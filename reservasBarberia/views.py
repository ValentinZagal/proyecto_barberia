from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import Servicio, Cliente, Cita
from .forms import (
    ServicioForm,
    ClienteForm,
    CitaForm,
    RegistroUsuarioForm,
)


def index(request):
    return render(request, 'index.html', {
        'servicios_count': Servicio.objects.count(),
        'clientes_count': Cliente.objects.count(),
        'citas_pendientes': Cita.objects.filter(estado='pendiente').order_by('fecha', 'hora')[:5],
    })

def register(request):
    if request.user.is_authenticated:
        return redirect('index')

    if request.method == 'POST':
        form = RegistroUsuarioForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Cuenta creada correctamente. Ahora puedes iniciar sesión.')
            return redirect('login')
        else:
            messages.error(request, 'Revisa los errores del formulario.')
    else:
        form = RegistroUsuarioForm()

    return render(request, 'register.html', {'form': form})

@login_required
def servicio_list(request):
    servicios = Servicio.objects.all().order_by('nombre')
    return render(request, 'reservasBarberia/servicio_list.html', {'servicios': servicios})


@login_required
def servicio_create(request):
    form = ServicioForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Servicio creado correctamente.')
        return redirect('servicio_list')
    return render(request, 'reservasBarberia/servicio_form.html', {'form': form, 'accion': 'Crear'})


@login_required
def servicio_update(request, pk):
    servicio = get_object_or_404(Servicio, pk=pk)
    form = ServicioForm(request.POST or None, instance=servicio)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Servicio actualizado.')
        return redirect('servicio_list')
    return render(request, 'reservasBarberia/servicio_form.html', {'form': form, 'accion': 'Editar'})


@login_required
def servicio_delete(request, pk):
    servicio = get_object_or_404(Servicio, pk=pk)
    if request.method == 'POST':
        servicio.delete()
        messages.success(request, 'Servicio eliminado.')
        return redirect('servicio_list')
    return render(request, 'reservasBarberia/servicio_confirm_delete.html', {'obj': servicio})


@login_required
def cliente_list(request):
    clientes = Cliente.objects.all().order_by('nombre')
    return render(request, 'reservasBarberia/cliente_list.html', {'clientes': clientes})


@login_required
def cliente_create(request):
    form = ClienteForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Cliente creado.')
        return redirect('cliente_list')
    return render(request, 'reservasBarberia/cliente_form.html', {'form': form, 'accion': 'Crear'})


@login_required
def cliente_update(request, pk):
    cliente = get_object_or_404(Cliente, pk=pk)
    form = ClienteForm(request.POST or None, instance=cliente)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Cliente actualizado.')
        return redirect('cliente_list')
    return render(request, 'reservasBarberia/cliente_form.html', {'form': form, 'accion': 'Editar'})


@login_required
def cliente_delete(request, pk):
    cliente = get_object_or_404(Cliente, pk=pk)
    if request.method == 'POST':
        cliente.delete()
        messages.success(request, 'Cliente eliminado.')
        return redirect('cliente_list')
    return render(request, 'reservasBarberia/cliente_confirm_delete.html', {'obj': cliente})

@login_required
def cita_list(request):
    citas = Cita.objects.select_related('cliente', 'servicio').order_by('-fecha', '-hora')
    return render(request, 'reservasBarberia/cita_list.html', {'citas': citas})


@login_required
def cita_create(request):
    form = CitaForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Cita creada.')
        return redirect('cita_list')
    return render(request, 'reservasBarberia/cita_form.html', {'form': form, 'accion': 'Crear'})


@login_required
def cita_update(request, pk):
    cita = get_object_or_404(Cita, pk=pk)
    form = CitaForm(request.POST or None, instance=cita)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Cita actualizada.')
        return redirect('cita_list')
    return render(request, 'reservasBarberia/cita_form.html', {'form': form, 'accion': 'Editar'})


@login_required
def cita_delete(request, pk):
    cita = get_object_or_404(Cita, pk=pk)
    if request.method == 'POST':
        cita.delete()
        messages.success(request, 'Cita eliminada.')
        return redirect('cita_list')
    return render(request, 'reservasBarberia/cita_confirm_delete.html', {'obj': cita})
