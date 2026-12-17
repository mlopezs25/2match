from datetime import datetime

from django.utils import timezone
from rest_framework import serializers
from .models import Campo, Partido


class CampoSerializer(serializers.ModelSerializer):
    """Convierte un campo en JSON con todos sus datos."""

    class Meta:
        model = Campo
        fields = ['id', 'nombre', 'direccion', 'zona', 'enlace_maps']


class PartidoSerializer(serializers.ModelSerializer):
    """Convierte un partido en JSON, con los datos de su campo y el nombre de su creador,
    y valida los datos de un partido nuevo."""

    campo_detalle = CampoSerializer(source='campo', read_only=True)
    creador_nombre = serializers.CharField(source='creador.username', read_only=True)

    class Meta:
        model = Partido
        fields = [
            'id',
            'creador',
            'creador_nombre',
            'campo',
            'campo_detalle',
            'fecha',
            'hora',
            'tipo',
            'plazas',
        ]
        extra_kwargs = {
            # El creador no lo manda el cliente: lo pone la vista con el usuario que ha iniciado sesión
            'creador': {'read_only': True},
        }

    def validate_plazas(self, value):
        """Comprueba que el partido tenga al menos una plaza libre."""
        if value < 1:
            raise serializers.ValidationError("Tiene que haber al menos una plaza.")
        return value

    def validate(self, data):
        """Comprueba lo que depende de varios datos a la vez: que el partido no sea
        en el pasado y que no tenga más plazas que jugadores caben en su tipo."""
        momento = timezone.make_aware(datetime.combine(data['fecha'], data['hora']))
        if momento <= timezone.now():
            raise serializers.ValidationError({"fecha": "El partido no puede ser en el pasado."})

        maximo = data['tipo'] * 2
        if data['plazas'] > maximo:
            raise serializers.ValidationError(
                {"plazas": f"En fútbol {data['tipo']} no puede haber más de {maximo} plazas."}
            )
        return data
