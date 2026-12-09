from django.db import models
from django.contrib.auth.models import User


class Campo(models.Model):
    """Campo o pista de fútbol donde se pueden organizar partidos."""

    nombre = models.CharField(max_length=100)
    direccion = models.CharField(max_length=200)
    zona = models.CharField(max_length=50)
    enlace_maps = models.URLField()

    def __str__(self):
        return f"{self.nombre} ({self.zona})"


class Partido(models.Model):
    """Partido que un usuario publica en un campo para que otros se apunten."""

    TIPOS = [
        (5, "Fútbol 5"),
        (7, "Fútbol 7"),
        (11, "Fútbol 11"),
    ]

    creador = models.ForeignKey(User, on_delete=models.CASCADE, related_name="partidos_creados")
    campo = models.ForeignKey(Campo, on_delete=models.PROTECT, related_name="partidos")
    fecha = models.DateField()
    hora = models.TimeField()
    tipo = models.PositiveSmallIntegerField(choices=TIPOS)
    plazas = models.PositiveSmallIntegerField()  # jugadores que pueden apuntarse

    class Meta:
        ordering = ["fecha", "hora"]

    def __str__(self):
        return f"Fútbol {self.tipo} en {self.campo.nombre} ({self.fecha} {self.hora})"
