from rest_framework import serializers
from .models import Learner


class LearnerSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = Learner
        fields = [
            'id', 'learner_id', 'first_name', 'last_name', 'middle_name',
            'full_name', 'gender', 'date_of_birth', 'grade_level', 'section',
            'address', 'contact_number', 'guardian_name', 'guardian_contact',
            'status', 'enrolled_date', 'updated_at',
        ]
        read_only_fields = ['enrolled_date', 'updated_at']


class LearnerListSerializer(serializers.ModelSerializer):
    """Compact serializer for list views."""
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = Learner
        fields = ['id', 'learner_id', 'full_name', 'grade_level', 'section', 'gender', 'status']
