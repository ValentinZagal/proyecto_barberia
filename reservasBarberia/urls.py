from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views_api import (
    ServicioViewSet,
    ClienteViewSet,
    CitaViewSet,
    me,
    register_api,
    PerfilUsuarioView,
    SolicitudCitaViewSet,
    barberos_por_servicio,
)

router = DefaultRouter()
router.register(r"servicios", ServicioViewSet)
router.register(r"clientes", ClienteViewSet)
router.register(r"citas", CitaViewSet)
router.register(r"barberos", BarberoViewSet, basename="barbero")
router.register(r"solicitudes", SolicitudCitaViewSet, basename="solicitud")

urlpatterns = [
    path("me/", me, name="me"),
    path("perfil/", PerfilUsuarioView.as_view(), name="perfil-usuario"),
    path("register/", RegisterView.as_view(), name="register"),
    path("api/barberos/servicio/<int:servicio_id>/", barberos_por_servicio),
    path("", include(router.urls)),
]
