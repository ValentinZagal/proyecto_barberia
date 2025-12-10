from django.contrib import admin
from .models import Usuario, Servicio, Cliente, Cita


@admin.register(Usuario)
class UsuarioAdmin(admin.ModelAdmin):
    list_display = ("username", "email", "rol", "is_staff", "is_superuser")
    list_filter = ("rol", "is_staff", "is_superuser")
    search_fields = ("username", "email")


@admin.register(Servicio)
class ServicioAdmin(admin.ModelAdmin):
    list_display = ("nombre", "duracion_minutos", "precio", "activo")
    list_filter = ("activo",)
    search_fields = ("nombre",)


@admin.register(Cliente)
class ClienteAdmin(admin.ModelAdmin):
    list_display = ("nombre", "correo", "telefono", "usuario")
    search_fields = ("nombre", "correo")


@admin.register(Cita)
class CitaAdmin(admin.ModelAdmin):
    list_display = ("fecha", "hora", "cliente", "servicio", "estado")
    list_filter = ("estado", "fecha")
