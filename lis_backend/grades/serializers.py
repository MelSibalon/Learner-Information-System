from rest_framework import serializers
from .models import Grade
from learners.serializers import LearnerListSerializer
from academics.serializers import SubjectSerializer


class GradeSerializer(serializers.ModelSerializer):
    learner_detail = LearnerListSerializer(source='learner', read_only=True)
    subject_detail = SubjectSerializer(source='subject', read_only=True)

    class Meta:
        model = Grade
        fields = [
            'id', 'learner', 'learner_detail', 'subject', 'subject_detail',
            'section', 'quarter', 'school_year', 'score', 'remarks',
            'recorded_at', 'updated_at',
        ]
        read_only_fields = ['remarks', 'recorded_at', 'updated_at']
