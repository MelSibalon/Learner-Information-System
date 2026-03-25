from django.db import models
from learners.models import Learner
from academics.models import Subject, Section


class Grade(models.Model):
    QUARTER_CHOICES = [
        ('Q1', 'First Quarter'),
        ('Q2', 'Second Quarter'),
        ('Q3', 'Third Quarter'),
        ('Q4', 'Fourth Quarter'),
    ]

    learner = models.ForeignKey(Learner, on_delete=models.CASCADE, related_name='grades')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='grades')
    section = models.ForeignKey(Section, on_delete=models.CASCADE, related_name='grades')
    quarter = models.CharField(max_length=2, choices=QUARTER_CHOICES)
    school_year = models.CharField(max_length=20)
    score = models.DecimalField(max_digits=5, decimal_places=2)
    remarks = models.CharField(max_length=20, blank=True, null=True)
    recorded_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['learner', 'subject', 'quarter']
        unique_together = ['learner', 'subject', 'quarter', 'school_year']

    def __str__(self):
        return f"{self.learner} | {self.subject} | {self.quarter} | {self.score}"

    def save(self, *args, **kwargs):
        if self.score >= 75:
            self.remarks = 'Passed'
        else:
            self.remarks = 'Failed'
        super().save(*args, **kwargs)
