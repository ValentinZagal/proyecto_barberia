# proyectoBarberia/urls.py
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from django.conf import settings
from django.conf.urls.static import static

from reservasBarberia.views_api import PostularBarberoView

from reservasBarberia.views_api import (
    ServicioViewSet,
    ClienteViewSet,
    CitaViewSet,
    me,
    RegisterView,
    PerfilUsuarioView,
    barberos_por_servicio,
    BarberoViewSet,
    SolicitudCitaViewSet
)

router = DefaultRouter()
router.register(r"servicios", ServicioViewSet, basename="servicio")
router.register(r"clientes", ClienteViewSet, basename="cliente")
router.register(r"citas", CitaViewSet, basename="cita")
router.register(r'barberos', BarberoViewSet, basename='barbero')
router.register(r"solicitudes", SolicitudCitaViewSet, basename="solicitud")


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
    path("api/me/", me, name="me"),
    path("api/register/", RegisterView.as_view(), name="register"),
    path("api/perfil/", PerfilUsuarioView.as_view(), name="perfil-usuario"),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("barberos/servicio/<int:servicio_id>/", barberos_por_servicio),
    path("api/postular-barbero/", PostularBarberoView.as_view(), name="postular-barbero"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)