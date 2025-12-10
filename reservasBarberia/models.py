# reservasBarberia/models.py
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.conf import settings

SEXO_CHOICES = [
    ("masculino", "Masculino"),
    ("femenino", "Femenino"),
    ("otro", "Otro"),
]

class Usuario(AbstractUser):
    ROLES = (
        ("cliente", "Cliente"),
        ("barbero", "Barbero"),
        ("admin", "Administrador"),
        ("programador", "Programador"),
    )

    rol = models.CharField(max_length=20, choices=ROLES, default="cliente")
    telefono = models.CharField(max_length=20, blank=True)
    sexo = models.CharField(
        max_length=20,
        blank=True,
        choices=SEXO_CHOICES,
        null=True,
    )
    foto_perfil = models.ImageField(
        upload_to="perfiles/",
        null=True,
        blank=True,
    )  
    
    experiencia_anios = models.PositiveIntegerField(
        blank=True, null=True, verbose_name="Experiencia (años)"
    )
    bio = models.TextField(
        blank=True, null=True, verbose_name="Sobre ti"
    )

    # (este ManyToMany lo puedes dejar, pero ya NO lo usamos en la lógica nueva)
    servicios_ofrecidos = models.ManyToManyField(
        "Servicio",
        blank=True,
        related_name="barberos_que_ofrecen"
    )

    hora_inicio_jornada = models.TimeField(null=True, blank=True)
    hora_fin_jornada = models.TimeField(null=True, blank=True)
    latitud = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitud = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    ubicacion = models.CharField(max_length=255, blank=True)
    ultimo_cambio_horario = models.DateTimeField(null=True, blank=True)
    ultimo_cambio_ubicacion = models.DateTimeField(null=True, blank=True)
    

    def es_barbero(self):
        return self.rol == "barbero"

    def __str__(self):
        return f"{self.username} ({self.rol})"


class Cliente(models.Model):
    usuario = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="perfil_cliente",
        null=True,
        blank=True,
    )
    nombre = models.CharField(max_length=150)
    correo = models.EmailField()
    telefono = models.CharField(max_length=30, blank=True)
    notas = models.TextField(blank=True)

    def __str__(self):
        return self.nombre


class Barbero(models.Model):
    usuario = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='perfil_barbero'
    )
    nombre = models.CharField(max_length=100)
    telefono = models.CharField(max_length=20, blank=True)
    especialidad = models.CharField(max_length=100, blank=True)
    activo = models.BooleanField(default=True)

    inicio_jornada = models.TimeField(null=True, blank=True)
    fin_jornada = models.TimeField(null=True, blank=True)

    def __str__(self):
        return self.nombre


class Servicio(models.Model):
    nombre = models.CharField(max_length=120)
    descripcion = models.TextField(blank=True)
    duracion_minutos = models.PositiveIntegerField(default=30)
    precio = models.DecimalField(max_digits=8, decimal_places=2)
    activo = models.BooleanField(default=True)

    # 🔑 Servicio pertenece a UN barbero
    barbero = models.ForeignKey(
        'Barbero',
        on_delete=models.CASCADE,
        related_name='servicios',
        null=True,
        blank=True,
    )

    def __str__(self):
        return self.nombre


class Cita(models.Model):
    ESTADOS = (
        ("pendiente", "Pendiente"),
        ("confirmada", "Confirmada"),
        ("cancelada", "Cancelada"),
    )

    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.CASCADE,
        related_name="citas",
    )
    servicio = models.ForeignKey(
        Servicio,
        on_delete=models.PROTECT,
        related_name="citas",
    )

    barbero = models.ForeignKey(
        Barbero,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="citas",
    )

    fecha = models.DateField()
    hora = models.TimeField()
    estado = models.CharField(
        max_length=20,
        choices=ESTADOS,
        default="pendiente",
    )
    notas = models.TextField(blank=True)
    creado_en = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.servicio} - {self.fecha} {self.hora}"


# 🆕 Solicitudes tipo “Uber”: cliente pide, barbero acepta/rechaza
class SolicitudCita(models.Model):
    ESTADOS_SOLICITUD = (
        ("pendiente", "Pendiente"),
        ("aceptada", "Aceptada"),
        ("rechazada", "Rechazada"),
        ("cancelada", "Cancelada"),
    )

    cliente = models.ForeignKey(
        Cliente,
        on_delete=models.CASCADE,
        related_name="solicitudes",
    )
    barbero = models.ForeignKey(
        Barbero,
        on_delete=models.CASCADE,
        related_name="solicitudes",
    )
    servicio = models.ForeignKey(
        Servicio,
        on_delete=models.CASCADE,
        related_name="solicitudes",
    )

    fecha = models.DateField()
    hora = models.TimeField()
    mensaje = models.TextField(blank=True)

    estado = models.CharField(
        max_length=20,
        choices=ESTADOS_SOLICITUD,
        default="pendiente",
    )
    creado_en = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Solicitud de {self.cliente} a {self.barbero} ({self.servicio})"
