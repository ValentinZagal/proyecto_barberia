# reservasBarberia/serializers.py
from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Usuario, Cliente, Servicio, Cita, Barbero, SolicitudCita
from django.utils import timezone
from datetime import timedelta


Usuario = get_user_model()

class BarberoSerializer(serializers.ModelSerializer):
    # Campos del usuario asociado (usuario = OneToOne con Usuario)
    username = serializers.CharField(source="usuario.username", read_only=True)
    email = serializers.EmailField(source="usuario.email", read_only=True)
    first_name = serializers.CharField(source="usuario.first_name", read_only=True)
    last_name = serializers.CharField(source="usuario.last_name", read_only=True)
    rol = serializers.CharField(source="usuario.rol", read_only=True)

    telefono = serializers.CharField(source="usuario.telefono", read_only=True)
    ubicacion = serializers.CharField(source="usuario.ubicacion", read_only=True)

    experiencia = serializers.IntegerField(
        source="usuario.experiencia_anios", read_only=True
    )
    descripcion = serializers.CharField(
        source="usuario.bio", read_only=True
    )

    hora_inicio_jornada = serializers.TimeField(
        source="usuario.hora_inicio_jornada", read_only=True
    )
    hora_fin_jornada = serializers.TimeField(
        source="usuario.hora_fin_jornada", read_only=True
    )

    foto_perfil_url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Barbero
        fields = [
            # campos propios del modelo Barbero
            "id",
            "usuario",
            "nombre",
            "inicio_jornada",
            "fin_jornada",

            # campos traídos del usuario
            "username",
            "email",
            "rol",
            "first_name",
            "last_name",
            "telefono",
            "ubicacion",
            "experiencia",
            "descripcion",
            "hora_inicio_jornada",
            "hora_fin_jornada",
            "foto_perfil_url",
        ]

    def get_foto_perfil_url(self, obj):
        request = self.context.get("request")
        foto = getattr(obj.usuario, "foto_perfil", None)
        if foto and hasattr(foto, "url") and request:
            return request.build_absolute_uri(foto.url)
        return None


class UsuarioSerializer(serializers.ModelSerializer):
    foto_perfil_url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Usuario
        fields = [
            "id",
            "username",
            "email",
            "rol",
            "first_name",
            "last_name",
            # descomenta solo si existen en tu modelo Usuario:
            # "telefono",
            # "direccion",
            # "descripcion",
            "foto_perfil",
            "foto_perfil_url",
            "servicios_ofrecidos",

        ]

    
    def get_foto_perfil_url(self, obj):
        request = self.context.get("request")
        if obj.foto_perfil:
            url = obj.foto_perfil.url
            if request is not None:
                return request.build_absolute_uri(url)
            return url
        return None
    
    servicios_ofrecidos = serializers.PrimaryKeyRelatedField(
    many=True,
    queryset=Servicio.objects.all(),
    required=False
)
        
class UsuarioPerfilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Usuario
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "telefono",
            "sexo",
            "foto_perfil",
            "rol",
            "hora_inicio_jornada",
            "hora_fin_jornada",
            "ubicacion",
            "experiencia_anios",
            "bio", 
        ]
        extra_kwargs = {
            "username": {"read_only": True},
            "rol": {"read_only": True},
            "hora_inicio_jornada": {"required": False, "allow_null": True},
            "hora_fin_jornada": {"required": False, "allow_null": True},
            "ubicacion": {"required": False, "allow_blank": True},
            "telefono": {"required": False, "allow_blank": True},
            "sexo": {"required": False, "allow_blank": True},
            "email": {"required": False, "allow_blank": True},
        }

    def get_foto_perfil_url(self, obj):
        request = self.context.get("request")
        if obj.foto_perfil and request:
            return request.build_absolute_uri(obj.foto_perfil.url)
        return None

    def validate(self, attrs):
        return attrs

    def update(self, instance, validated_data):
        """
        Guardamos los datos y actualizamos los timestamps de cooldown
        sólo si realmente cambiaron horario / ubicación.
        """
        now = timezone.now()
        es_barbero = instance.rol == "barbero"

        # Detectamos si efectivamente hubo cambios
        cambia_horario = False
        cambia_ubicacion = False

        if es_barbero:
            if (
                "hora_inicio_jornada" in validated_data
                or "hora_fin_jornada" in validated_data
            ):
                cambia_horario = True

            if (
                "latitud" in validated_data
                or "longitud" in validated_data
                or "ubicacion" in validated_data
            ):
                cambia_ubicacion = True

        # Actualizamos los campos normales
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        # Actualizamos las fechas de cooldown si aplica
        if es_barbero and cambia_horario:
            instance.ultimo_cambio_horario = now

        if es_barbero and cambia_ubicacion:
            instance.ultimo_cambio_ubicacion = now

        instance.save()
        return instance

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = Usuario
        fields = [
            "username",
            "email",
            "password",
            "rol",
            "hora_inicio_jornada",
            "hora_fin_jornada",
            "ubicacion",
            "latitud",
            "longitud",
            "experiencia_anios",
            "bio",
        ]

        extra_kwargs = {
            "rol": {"required": False},
            "hora_inicio_jornada": {"required": False, "allow_null": True},
            "hora_fin_jornada": {"required": False, "allow_null": True},
            "ubicacion": {"required": False, "allow_blank": True},
            "latitud": {"required": False, "allow_null": True},
            "longitud": {"required": False, "allow_null": True},
            "experiencia_anios": {"required": False, "allow_null": True},
            "bio": {"required": False, "allow_blank": True},
        }

    def create(self, validated_data):
        # Si no viene rol, lo dejamos como cliente
        rol = validated_data.get("rol", "cliente")
        validated_data["rol"] = rol

        # Guardar user con contraseña encriptada
        password = validated_data.pop("password")
        user = Usuario(**validated_data)
        user.set_password(password)
        user.save()

        # 🔥 SI ES CLIENTE → CREAR AUTOMÁTICAMENTE SU PERFIL Cliente
        if rol == "cliente":
            Cliente.objects.create(
                usuario=user,
                nombre=user.username,
                correo=user.email,
                telefono="",
                notas="",
            )

        return user

class ServicioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Servicio
        fields = "__all__"


class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = "__all__"


class CitaSerializer(serializers.ModelSerializer):
    # nombres “bonitos” solo lectura
    cliente_nombre = serializers.CharField(
        source="cliente.nombre", read_only=True
    )
    servicio_nombre = serializers.CharField(
        source="servicio.nombre", read_only=True
    )
    barbero_nombre = serializers.CharField(
        source="barbero.nombre", read_only=True, allow_null=True
    )
    barbero_username = serializers.CharField(
        source="barbero.usuario.username", read_only=True, allow_null=True
    )

    class Meta:
        model = Cita
        fields = [
            "id",
            "cliente",
            "cliente_nombre",
            "servicio",
            "servicio_nombre",
            "fecha",
            "hora",
            "estado",
            "notas",
            "barbero",          # FK (id del barbero)
            "barbero_nombre",   # nombre mostrado
            "barbero_username", # username del usuario del barbero
        ]
        
class SolicitudCitaSerializer(serializers.ModelSerializer):
    cliente_nombre = serializers.CharField(source="cliente.nombre", read_only=True)
    barbero_nombre = serializers.CharField(source="barbero.nombre", read_only=True)
    servicio_nombre = serializers.CharField(source="servicio.nombre", read_only=True)

    class Meta:
        model = SolicitudCita
        fields = "__all__"        