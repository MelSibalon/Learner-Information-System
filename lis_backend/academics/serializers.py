from rest_framework import serializers
from .models import Subject, Section, Enrollment
from learners.serializers import LearnerListSerializer


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ['id', 'code', 'name', 'description', 'grade_level', 'units', 'created_at']
        read_only_fields = ['created_at']


class SectionSerializer(serializers.ModelSerializer):
    enrollments_count = serializers.SerializerMethodField()

    class Meta:
        model = Section
        fields = ['id', 'name', 'grade_level', 'adviser', 'room', 'school_year', 'enrollments_count', 'created_at']
        read_only_fields = ['created_at']

    def get_enrollments_count(self, obj):
        return obj.enrollments.filter(status='Enrolled').count()


class EnrollmentSerializer(serializers.ModelSerializer):
    learner_detail = LearnerListSerializer(source='learner', read_only=True)
    section_detail = SectionSerializer(source='section', read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'learner', 'learner_detail', 'section', 'section_detail',
                  'school_year', 'status', 'enrolled_at']
        read_only_fields = ['enrolled_at']
