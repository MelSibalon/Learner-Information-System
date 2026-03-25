from django.db import models
from learners.models import Learner


class Subject(models.Model):
    code = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    grade_level = models.CharField(max_length=20)
    units = models.DecimalField(max_digits=4, decimal_places=1, default=1.0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['grade_level', 'name']

    def __str__(self):
        return f"{self.code} - {self.name}"


class Section(models.Model):
    name = models.CharField(max_length=100)
    grade_level = models.CharField(max_length=20)
    adviser = models.CharField(max_length=200, blank=True, null=True)
    room = models.CharField(max_length=50, blank=True, null=True)
    school_year = models.CharField(max_length=20)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['grade_level', 'name']
        unique_together = ['name', 'grade_level', 'school_year']

    def __str__(self):
        return f"{self.grade_level} - {self.name} ({self.school_year})"


class Enrollment(models.Model):
    STATUS_CHOICES = [
        ('Enrolled', 'Enrolled'),
        ('Dropped', 'Dropped'),
        ('Completed', 'Completed'),
    ]

    learner = models.ForeignKey(Learner, on_delete=models.CASCADE, related_name='enrollments')
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='enrollments')
    school_year = models.CharField(max_length=20)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Enrolled')
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-enrolled_at']
        unique_together = ['learner', 'section', 'school_year']

    def __str__(self):
        return f"{self.learner} enrolled in {self.section} ({self.school_year})"
