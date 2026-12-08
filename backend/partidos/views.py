from rest_framework.views import APIView
from rest_framework.response import Response


class EstadoAPIView(APIView):
    """Vista para comprobar que la API está funcionando."""

    def get(self, request):
        """Responde a GET /api/ con el estado del servidor."""
        return Response({"estado": "ok"})