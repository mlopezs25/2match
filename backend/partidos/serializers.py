from rest_framework import serializers
from .models import Campo, Partido


class CampoSerializer(serializers.ModelSerializer):
    """Convierte un campo en JSON con todos sus datos."""

    class Meta:
        model = Campo
        fields = ['id', 'nombre', 'direccion', 'zona', 'enlace_maps']


class PartidoSerializer(serializers.ModelSerializer):
    """Convierte un partido en JSON, con los datos de su campo y el nombre de su creador."""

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
