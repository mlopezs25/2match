from django.contrib.auth import authenticate
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import RegistroSerializer


def datos_sesion(usuario):
    """Devuelve lo que React necesita al entrar: el token y quién es el usuario."""
    token, creado = Token.objects.get_or_create(user=usuario)
    return {
        "token": token.key,
        "usuario": usuario.username,
        "es_admin": usuario.is_staff,
    }


class RegistroAPIView(APIView):
    """Registro de usuarios nuevos."""

    def post(self, request):
        """Responde a POST /api/usuarios/: crea el usuario y le deja la sesión iniciada."""
        serializer = RegistroSerializer(data=request.data)
        if serializer.is_valid():
            usuario = serializer.save()
            return Response(datos_sesion(usuario), status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class SesionAPIView(APIView):
    """Inicio y cierre de sesión con token."""

    def post(self, request):
        """Responde a POST /api/sesion/: comprueba el usuario y la contraseña y devuelve el token."""
        usuario = authenticate(
            username=request.data.get("username"),
            password=request.data.get("password"),
        )
        if usuario is None:
            return Response(
                {"error": "Usuario o contraseña incorrectos"},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        return Response(datos_sesion(usuario))

    def delete(self, request):
        """Responde a DELETE /api/sesion/: borra el token del usuario para que deje de servir."""
        if not request.user.is_authenticated:
            return Response(
                {"error": "No has iniciado sesión"},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
