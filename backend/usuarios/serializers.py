from django.contrib.auth import password_validation
from django.contrib.auth.models import User
from rest_framework import serializers


class RegistroSerializer(serializers.ModelSerializer):
    """Valida los datos de un usuario nuevo y lo crea con la contraseña cifrada."""

    class Meta:
        model = User
        fields = ['username', 'email', 'password']
        extra_kwargs = {
            'email': {'required': True, 'allow_blank': False},
            'password': {'write_only': True},
        }

    def validate_email(self, value):
        """Comprueba que no haya otro usuario con el mismo email."""
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Ya hay un usuario con ese email.")
        return value

    def validate_password(self, value):
        """Aplica las reglas de contraseña de settings.py: longitud mínima, que no sea muy común, etc."""
        password_validation.validate_password(value)
        return value

    def create(self, validated_data):
        """Crea el usuario con create_user, que guarda la contraseña cifrada y no en texto plano."""
        return User.objects.create_user(**validated_data)
