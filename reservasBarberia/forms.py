from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import get_user_model

from .models import Cliente

Usuario = get_user_model()


class RegistroUsuarioForm(UserCreationForm):
    first_name = forms.CharField(label="Nombre", max_length=150)
    last_name = forms.CharField(label="Apellido", max_length=150)
    email = forms.EmailField(label="Gmail")
    telefono = forms.CharField(label="Teléfono", max_length=20)
    rol = forms.ChoiceField(
        label="Tipo de usuario",
        choices=(
            ("cliente", "Cliente"),
            ("barbero", "Barbero"),
        )
    )

    class Meta(UserCreationForm.Meta):
        model = Usuario
        fields = ("username", "first_name", "last_name", "email", "telefono", "rol")

    def save(self, commit=True):
        user = super().save(commit=False)
        user.first_name = self.cleaned_data["first_name"]
        user.last_name = self.cleaned_data["last_name"]
        user.email = self.cleaned_data["email"]
        user.rol = self.cleaned_data["rol"]


        if user.rol == "barbero":
            user.is_staff = True

        if commit:
            user.save()


            if user.rol == "cliente":
                Cliente.objects.create(
                    nombre=user.first_name,
                    correo=user.email,
                    telefono=self.cleaned_data["telefono"],
                    usuario=user
                )

        return user
