from datetime import datetime, timedelta
from django.contrib.auth import get_user_model
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.generics import RetrieveUpdateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from .serializers import RegisterSerializer
from rest_framework import generics
from rest_framework.exceptions import PermissionDenied, ValidationError



from .models import Usuario, Cliente, Servicio, Cita, Barbero, SolicitudCita
from .serializers import (
    UsuarioSerializer,
    UsuarioPerfilSerializer,
    ClienteSerializer,
    ServicioSerializer,
    CitaSerializer,
    BarberoSerializer,
    SolicitudCitaSerializer,
    RegisterSerializer,
)
from django.shortcuts import get_object_or_404

UsuarioModel = get_user_model()

# ============================================================
#   REGISTRO — CREA USUARIO + CLIENTE AUTOMÁTICAMENTE
# ============================================================

class BarberoViewSet(viewsets.ModelViewSet):
    queryset = Barbero.objects.all()
    serializer_class = BarberoSerializer
    permission_classes = [IsAuthenticated]

class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []  # sin JWT aquí

    def post(self, request):
        data = request.data

        required = ["username", "email", "password"]
        for field in required:
            if not data.get(field):
                return Response({"detail": f"Falta el campo {field}"}, status=400)

        # Convertir experiencia a número (o dejarla en None si viene vacía)
        experiencia_val = data.get("experiencia")
        try:
            experiencia_anios = (
                int(experiencia_val) if experiencia_val not in (None, "",) else None
            )
        except (ValueError, TypeError):
            experiencia_anios = None

        usuario = UsuarioModel.objects.create(
            username=data["username"],
            email=data["email"],
            rol=data.get("rol", "cliente"),          # "cliente" o "barbero"
            experiencia_anios=experiencia_anios,     # ✅ nombre correcto
            bio=data.get("descripcion", ""),         # ✅ va al campo "bio"
            hora_inicio_jornada=data.get("hora_inicio_jornada") or None,
            hora_fin_jornada=data.get("hora_fin_jornada") or None,
            ubicacion=data.get("ubicacion", "") or "",
            latitud=data.get("latitud") or None,
            longitud=data.get("longitud") or None,
        )

        usuario.set_password(data["password"])
        usuario.save()

        return Response(
            {"message": "Usuario registrado correctamente."},
            status=201,
        )

    
# ============================================================
#   PERFIL / API ME
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    user = request.user

    # cliente asociado (si existe)
    try:
        cliente = Cliente.objects.get(usuario=user)
        cliente_id = cliente.id
    except Cliente.DoesNotExist:
        cliente_id = None

    # barbero asociado (si existe)
    try:
        barbero = Barbero.objects.get(usuario=user)
        barbero_id = barbero.id
        barbero_nombre = barbero.nombre
        barbero_especialidad = barbero.especialidad
    except Barbero.DoesNotExist:
        barbero_id = None
        barbero_nombre = None
        barbero_especialidad = None

    if getattr(user, "foto_perfil", None):
        foto_url = request.build_absolute_uri(user.foto_perfil.url)
    else:
        foto_url = None

    data = {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "rol": getattr(user, "rol", None),
        "foto_perfil_url": foto_url,

        # campos extra del usuario (si los tienes en el modelo Usuario)
        "telefono": getattr(user, "telefono", None),
        "sexo": getattr(user, "sexo", None),
        "ubicacion": getattr(user, "ubicacion", None),
        "foto_perfil_url": foto_url,

        # jornada del usuario (si la tiene en el modelo Usuario)
        "hora_inicio_jornada": getattr(user, "hora_inicio_jornada", None),
        "hora_fin_jornada": getattr(user, "hora_fin_jornada", None),

        "experiencia_anios": user.experiencia_anios,  # NUEVO
        "bio": user.bio, 
        
        # relaciones
        "cliente_id": cliente_id,
        "barbero_id": barbero_id,
        "barbero_nombre": barbero_nombre,
        "barbero_especialidad": barbero_especialidad,
    }

    return Response(data)

class PerfilUsuarioView(RetrieveUpdateAPIView):
    """
    Vista para editar el perfil del usuario logueado (/api/perfil/).
    La usa tu pantalla de 'Editar perfil'.
    """
    serializer_class = UsuarioPerfilSerializer
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_object(self):
        return self.request.user

# ============================================================
#   SERVICIOS
# ============================================================

class ServicioViewSet(viewsets.ModelViewSet):
    serializer_class = ServicioSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = Servicio.objects.all()

        # No logueado → solo servicios activos
        if not user.is_authenticated:
            return qs.filter(activo=True)

        rol = getattr(user, "rol", None)

        # Admin ve todo
        if rol == "admin":
            return qs

        # Barbero ve solo sus servicios
        if rol == "barbero":
            try:
                barbero = Barbero.objects.get(usuario=user)
            except Barbero.DoesNotExist:
                return Servicio.objects.none()
            return qs.filter(barbero=barbero)

        # Cliente (u otros roles) → todos los servicios activos
        return qs.filter(activo=True)

    # Cuando se crea un servicio, se asocia al barbero logueado
    def perform_create(self, serializer):
        user = self.request.user
        rol = getattr(user, "rol", None)

        # Admin: puede crear servicios sin ligarlos a un barbero específico
        if rol == "admin":
            serializer.save()
            return

        # Solo barberos pueden crear servicios
        if rol != "barbero":
            raise PermissionDenied("Solo un barbero puede crear servicios.")

        # Buscar perfil de barbero; si no existe, lo creamos automáticamente
        try:
            barbero = Barbero.objects.get(usuario=user)
        except Barbero.DoesNotExist:
            barbero = Barbero.objects.create(
                usuario=user,
                nombre=user.first_name or user.username or "Barbero",
            )

        # Guardar el servicio asociado a este barbero
        serializer.save(barbero=barbero)


    def _puede_editar_servicio(self, user, servicio: Servicio) -> bool:
        if not user.is_authenticated:
            return False

        rol = getattr(user, "rol", None)

        # Admin puede todo
        if rol == "admin":
            return True

        if rol == "barbero":
            try:
                barbero = Barbero.objects.get(usuario=user)
            except Barbero.DoesNotExist:
                return False
            return servicio.barbero_id == barbero.id

        return False

    def perform_update(self, serializer):
        servicio = self.get_object()
        if not self._puede_editar_servicio(self.request.user, servicio):
            raise PermissionDenied("No puedes modificar este servicio.")
        serializer.save()

    def perform_destroy(self, instance):
        if not self._puede_editar_servicio(self.request.user, instance):
            raise PermissionDenied("No puedes eliminar este servicio.")
        instance.delete()



# ============================================================
#   CLIENTES
# ============================================================

class ClienteViewSet(viewsets.ModelViewSet):
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer
    permission_classes = [permissions.IsAuthenticated]


# ============================================================
#   BARBEROS POR SERVICIO
# ============================================================

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def barberos_por_servicio(request, servicio_id):
    """
    Devuelve el barbero dueño de ese servicio (Servicio.barbero).
    Siempre devuelve una LISTA (0 ó 1 elemento).
    """
    try:
        servicio = Servicio.objects.select_related("barbero", "barbero__usuario").get(
            id=servicio_id
        )
    except Servicio.DoesNotExist:
        return Response([], status=200)

    barbero = getattr(servicio, "barbero", None)
    if not barbero:
        return Response([], status=200)

    usuario = barbero.usuario

    nombre = (
        barbero.nombre
        or f"{getattr(usuario, 'first_name', '')} {getattr(usuario, 'last_name', '')}".strip()
        or usuario.username
    )

    data = [
        {
            "id": barbero.id,             # 🔑 id del modelo Barbero
            "nombre": nombre,
            "descripcion": getattr(barbero, "especialidad", "")
            or "Barbero disponible para este servicio.",
            "username": usuario.username,
        }
    ]

    return Response(data, status=200)

# ============================================================
#   POSTULACIÓN A BARBERO
# ============================================================

class PostularBarberoView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        user.rol = "empleado"
        user.save()

        return Response({"detail": "Postulación enviada correctamente."}, status=201)


# ============================================================
#   CITAS
# ============================================================

def validar_horario_cita(barbero, servicio, fecha, hora):
    """
    Valida que la cita:
    - esté dentro del horario del barbero
    - no se solape con otras citas de ese barbero
    Usa el horario guardado en Usuario.hora_inicio_jornada / hora_fin_jornada.
    """
    from datetime import datetime, timedelta

    usuario = getattr(barbero, "usuario", None)

    hora_inicio = getattr(usuario, "hora_inicio_jornada", None)
    hora_fin = getattr(usuario, "hora_fin_jornada", None)

    # Si el barbero no tiene horario definido, no aplicamos restricción
    if not (hora_inicio and hora_fin):
        return

    # 1) Que la hora esté dentro del rango de trabajo
    if not (hora_inicio <= hora < hora_fin):
        raise ValidationError(
            {"hora": "La hora seleccionada está fuera del horario del barbero."}
        )

    # 2) Que la cita COMPLETE quepa dentro del horario
    inicio_dt = datetime.combine(fecha, hora)
    fin_dt = inicio_dt + timedelta(minutes=servicio.duracion_minutos)
    fin_jornada_dt = datetime.combine(fecha, hora_fin)

    if fin_dt > fin_jornada_dt:
        raise ValidationError(
            {"hora": "La cita termina fuera del horario de atención del barbero."}
        )

    # 3) Que no se solape con otras citas de ese barbero en ese día
    from .models import Cita  # por si acaso

    citas = (
        Cita.objects.filter(barbero=barbero, fecha=fecha)
        .exclude(estado="cancelada")
    )

    for c in citas:
        c_ini = datetime.combine(c.fecha, c.hora)
        c_fin = c_ini + timedelta(minutes=c.servicio.duracion_minutos)

        # Si los intervalos se cruzan, no es válido
        if not (fin_dt <= c_ini or inicio_dt >= c_fin):
            raise ValidationError(
                {"hora": "El barbero ya tiene una cita en ese horario."}
            )


class CitaViewSet(viewsets.ModelViewSet):
    queryset = Cita.objects.all().select_related("cliente", "servicio", "barbero")
    serializer_class = CitaSerializer

    def get_queryset(self):
        user = self.request.user
        qs = super().get_queryset()

        if not user.is_authenticated:
            return qs.none()

        # Cliente: solo sus citas
        if getattr(user, "rol", None) == "cliente":
            cliente = getattr(user, "perfil_cliente", None)
            if cliente:
                return qs.filter(cliente=cliente)
            return qs.none()

        # Barbero: solo citas asignadas a él
        if getattr(user, "rol", None) == "barbero":
            barbero = getattr(user, "perfil_barbero", None)
            if barbero:
                return qs.filter(barbero=barbero)
            return qs.none()

        # Admin / programador: todas
        return qs

    def perform_create(self, serializer):
        """
        Si la cita la crea un cliente logueado,
        usamos su perfil_cliente automáticamente
        y validamos horario del barbero.
        """
        user = self.request.user
        cliente = None
        if user.is_authenticated and getattr(user, "rol", None) == "cliente":
            cliente = getattr(user, "perfil_cliente", None)

        datos = serializer.validated_data
        barbero = datos.get("barbero")
        servicio = datos.get("servicio")
        fecha = datos.get("fecha")
        hora = datos.get("hora")

        if barbero and servicio and fecha and hora:
            validar_horario_cita(barbero, servicio, fecha, hora)

        serializer.save(cliente=cliente or datos.get("cliente"))


class SolicitudCitaViewSet(viewsets.ModelViewSet):
    serializer_class = SolicitudCitaSerializer

    def get_queryset(self):
        user = self.request.user
        qs = SolicitudCita.objects.select_related(
            "cliente", "barbero", "servicio"
        ).all()

        if not user.is_authenticated:
            return qs.none()

        if user.rol == "cliente":
            cliente = getattr(user, "perfil_cliente", None)
            if cliente:
                return qs.filter(cliente=cliente)
            return qs.none()

        if user.rol == "barbero":
            barbero = getattr(user, "perfil_barbero", None)
            if barbero:
                return qs.filter(barbero=barbero)
            return qs.none()

        # admin / programador
        return qs

    def perform_create(self, serializer):
        """
        Si la solicitud la crea un cliente logueado,
        usamos su perfil_cliente automáticamente
        y validamos que la hora esté dentro del horario del barbero.
        """
        user = self.request.user
        cliente = None
        if user.is_authenticated and getattr(user, "rol", None) == "cliente":
            cliente = getattr(user, "perfil_cliente", None)

        datos = serializer.validated_data
        barbero = datos.get("barbero")
        servicio = datos.get("servicio")
        fecha = datos.get("fecha")
        hora = datos.get("hora")

        if barbero and servicio and fecha and hora:
            validar_horario_cita(barbero, servicio, fecha, hora)

        serializer.save(cliente=cliente or datos.get("cliente"))

    @action(detail=True, methods=["post"])
    def aceptar(self, request, pk=None):
        """
        Barbero acepta la solicitud → se crea Cita confirmada.
        """
        solicitud = self.get_object()
        user = request.user

        if getattr(user, "rol", None) != "barbero":
            return Response(
                {"detail": "Solo barberos pueden aceptar solicitudes."},
                status=status.HTTP_403_FORBIDDEN,
            )

        barbero = getattr(user, "perfil_barbero", None)
        if solicitud.barbero != barbero:
            return Response(
                {"detail": "No tienes permiso sobre esta solicitud."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if solicitud.estado != "pendiente":
            return Response(
                {"detail": "La solicitud ya fue procesada."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cita = Cita.objects.create(
            cliente=solicitud.cliente,
            servicio=solicitud.servicio,
            barbero=solicitud.barbero,
            fecha=solicitud.fecha,
            hora=solicitud.hora,
            estado="confirmada",
            notas=solicitud.mensaje,
        )

        solicitud.estado = "aceptada"
        solicitud.save()

        return Response(
            {"detail": "Solicitud aceptada", "cita_id": cita.id},
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=["post"])
    def rechazar(self, request, pk=None):
        """
        Barbero rechaza la solicitud.
        """
        solicitud = self.get_object()
        user = request.user

        if getattr(user, "rol", None) != "barbero":
            return Response(
                {"detail": "Solo barberos pueden rechazar solicitudes."},
                status=status.HTTP_403_FORBIDDEN,
            )

        barbero = getattr(user, "perfil_barbero", None)
        if solicitud.barbero != barbero:
            return Response(
                {"detail": "No tienes permiso sobre esta solicitud."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if solicitud.estado != "pendiente":
            return Response(
                {"detail": "La solicitud ya fue procesada."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        solicitud.estado = "rechazada"
        solicitud.save()

        return Response(
            {"detail": "Solicitud rechazada"},
            status=status.HTTP_200_OK,
        )


# ============================================================
#   HORARIOS DISPONIBLES
# ============================================================

    @action(detail=False, methods=["get"], url_path="horarios-disponibles")
    def horarios_disponibles(self, request):
        barbero_id = request.query_params.get("barbero")
        servicio_id = request.query_params.get("servicio")
        fecha_str = request.query_params.get("fecha")

        if not (barbero_id and servicio_id and fecha_str):
            return Response({"detail": "Faltan parámetros."}, status=400)

        try:
            fecha = datetime.strptime(fecha_str, "%Y-%m-%d").date()
        except:
            return Response({"detail": "Fecha inválida."}, status=400)

        try:
            barbero = UsuarioModel.objects.get(id=barbero_id)
        except UsuarioModel.DoesNotExist:
            return Response({"detail": "Barbero no encontrado."}, status=404)

        servicio = Servicio.objects.get(id=servicio_id)
        duracion = timedelta(minutes=servicio.duracion_minutos + 15)

        inicio = datetime.combine(fecha, barbero.hora_inicio_jornada)
        fin = datetime.combine(fecha, barbero.hora_fin_jornada)

        citas = Cita.objects.filter(barbero=barbero, fecha=fecha)

        horarios = []
        current = inicio
        while current + duracion <= fin:
            disponible = True
            for c in citas:
                c_i = datetime.combine(c.fecha, c.hora)
                c_f = c_i + timedelta(minutes=c.servicio.duracion_minutos + 15)
                if not (current + duracion <= c_i or current >= c_f):
                    disponible = False
                    break
            if disponible:
                horarios.append(current.time().strftime("%H:%M"))
            current += timedelta(minutes=30)

        return Response({"horarios": horarios})
