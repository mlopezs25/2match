from datetime import date

from django.utils import timezone
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Campo, Inscripcion, Partido
from .serializers import CampoSerializer, PartidoSerializer


class EstadoAPIView(APIView):
    """Vista para comprobar que la API está funcionando."""

    def get(self, request):
        """Responde a GET /api/ con el estado del servidor."""
        return Response({"estado": "ok"})


class CampoListAPIView(APIView):
    """Lista de campos, que se puede filtrar por zona."""

    def get(self, request):
        """Responde a GET /api/campos/ y admite el filtro ?zona=."""
        campos = Campo.objects.all().order_by('nombre')

        zona = request.query_params.get('zona')
        if zona:
            campos = campos.filter(zona=zona)

        serializer = CampoSerializer(campos, many=True)
        return Response(serializer.data)


class CampoDetailAPIView(APIView):
    """Datos de un campo concreto."""

    def get(self, request, pk):
        """Responde a GET /api/campos/<id>/, o con un 404 si el campo no existe."""
        try:
            campo = Campo.objects.get(pk=pk)
        except Campo.DoesNotExist:
            return Response({"error": "Campo no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = CampoSerializer(campo)
        return Response(serializer.data)


class PartidoListAPIView(APIView):
    """Lista de los partidos de hoy en adelante, que se puede filtrar por fecha y por zona,
    y creación de partidos nuevos."""

    def get(self, request):
        """Responde a GET /api/partidos/ y admite los filtros ?fecha=AAAA-MM-DD y ?zona=."""
        hoy = timezone.localdate()
        partidos = Partido.objects.filter(fecha__gte=hoy)

        fecha = request.query_params.get('fecha')
        if fecha:
            try:
                fecha = date.fromisoformat(fecha)
            except ValueError:
                return Response(
                    {"error": "La fecha debe tener el formato AAAA-MM-DD"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            partidos = partidos.filter(fecha=fecha)

        zona = request.query_params.get('zona')
        if zona:
            partidos = partidos.filter(campo__zona=zona)

        serializer = PartidoSerializer(partidos, many=True)
        return Response(serializer.data)

    def post(self, request):
        """Responde a POST /api/partidos/: crea un partido cuyo creador es el usuario que ha iniciado sesión."""
        if not request.user.is_authenticated:
            return Response(
                {"error": "Tienes que iniciar sesión para crear un partido"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        serializer = PartidoSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(creador=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PartidoDetailAPIView(APIView):
    """Datos de un partido concreto."""

    def get(self, request, pk):
        """Responde a GET /api/partidos/<id>/, o con un 404 si el partido no existe."""
        try:
            partido = Partido.objects.get(pk=pk)
        except Partido.DoesNotExist:
            return Response({"error": "Partido no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        serializer = PartidoSerializer(partido)
        return Response(serializer.data)


class InscripcionAPIView(APIView):
    """Apuntarse a un partido y desapuntarse."""

    def post(self, request, pk):
        """Responde a POST /api/partidos/<id>/inscripciones/: apunta al usuario que ha iniciado sesión.
        Da un 409 si el partido ya ha empezado, si ya estaba apuntado o si no quedan plazas."""
        if not request.user.is_authenticated:
            return Response(
                {"error": "Tienes que iniciar sesión para apuntarte"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            partido = Partido.objects.get(pk=pk)
        except Partido.DoesNotExist:
            return Response({"error": "Partido no encontrado"}, status=status.HTTP_404_NOT_FOUND)

        if partido.ha_empezado():
            return Response({"error": "El partido ya ha empezado"}, status=status.HTTP_409_CONFLICT)

        if partido.inscripciones.filter(usuario=request.user).exists():
            return Response({"error": "Ya estás apuntado a este partido"}, status=status.HTTP_409_CONFLICT)

        if partido.plazas_libres() <= 0:
            return Response({"error": "El partido está completo"}, status=status.HTTP_409_CONFLICT)

        Inscripcion.objects.create(usuario=request.user, partido=partido)
        # Se devuelve el partido con las plazas libres y los jugadores ya actualizados
        return Response(PartidoSerializer(partido).data, status=status.HTTP_201_CREATED)

    def delete(self, request, pk):
        """Responde a DELETE /api/partidos/<id>/inscripciones/: borra la inscripción del usuario
        que ha iniciado sesión, o da un 404 si no estaba apuntado."""
        if not request.user.is_authenticated:
            return Response(
                {"error": "Tienes que iniciar sesión para desapuntarte"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            inscripcion = Inscripcion.objects.get(partido=pk, usuario=request.user)
        except Inscripcion.DoesNotExist:
            return Response({"error": "No estás apuntado a este partido"}, status=status.HTTP_404_NOT_FOUND)

        inscripcion.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MisPartidosAPIView(APIView):
    """Partidos del usuario que ha iniciado sesión."""

    def get(self, request):
        """Responde a GET /api/usuarios/yo/partidos/ con los partidos que ha creado y los partidos
        en los que está apuntado. Incluye los ya jugados, y los más lejanos en el tiempo van primero."""
        if not request.user.is_authenticated:
            return Response(
                {"error": "Tienes que iniciar sesión para ver tus partidos"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        creados = Partido.objects.filter(creador=request.user).order_by('-fecha', '-hora')
        apuntado = Partido.objects.filter(inscripciones__usuario=request.user).order_by('-fecha', '-hora')
        return Response({
            "creados": PartidoSerializer(creados, many=True).data,
            "apuntado": PartidoSerializer(apuntado, many=True).data,
        })
