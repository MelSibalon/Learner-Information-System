from rest_framework import serializers
from .models import AttendanceRecord
from learners.serializers import LearnerListSerializer


class AttendanceRecordSerializer(serializers.ModelSerializer):
    learner_detail = LearnerListSerializer(source='learner', read_only=True)

    class Meta:
        model = AttendanceRecord
        fields = [
            'id', 'learner', 'learner_detail', 'section', 'date',
            'status', 'remarks', 'recorded_at',
        ]
        read_only_fields = ['recorded_at']


class BulkAttendanceSerializer(serializers.Serializer):
    """For bulk-creating attendance records for a whole class."""
    section = serializers.IntegerField()
    date = serializers.DateField()
    records = serializers.ListField(
        child=serializers.DictField()
    )
