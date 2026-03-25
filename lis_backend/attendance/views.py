from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import AttendanceRecord
from .serializers import AttendanceRecordSerializer
from learners.models import Learner


class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = AttendanceRecord.objects.select_related('learner', 'section').all()
    serializer_class = AttendanceRecordSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['learner__first_name', 'learner__last_name']
    ordering_fields = ['date', 'status']
    ordering = ['-date']

    def get_queryset(self):
        queryset = AttendanceRecord.objects.select_related('learner', 'section').all()
        learner = self.request.query_params.get('learner')
        section = self.request.query_params.get('section')
        date = self.request.query_params.get('date')
        status = self.request.query_params.get('status')
        if learner:
            queryset = queryset.filter(learner_id=learner)
        if section:
            queryset = queryset.filter(section_id=section)
        if date:
            queryset = queryset.filter(date=date)
        if status:
            queryset = queryset.filter(status=status)
        return queryset

    @action(detail=False, methods=['get'])
    def today_summary(self, request):
        today = timezone.now().date()
        total = Learner.objects.filter(status='Active').count()
        present = AttendanceRecord.objects.filter(date=today, status='Present').count()
        absent = AttendanceRecord.objects.filter(date=today, status='Absent').count()
        late = AttendanceRecord.objects.filter(date=today, status='Late').count()
        return Response({
            'date': today,
            'total_learners': total,
            'present': present,
            'absent': absent,
            'late': late,
        })

    @action(detail=False, methods=['post'])
    def bulk_create(self, request):
        records_data = request.data.get('records', [])
        created = []
        for record in records_data:
            obj, _ = AttendanceRecord.objects.update_or_create(
                learner_id=record['learner'],
                date=record['date'],
                defaults={
                    'section_id': record.get('section'),
                    'status': record.get('status', 'Present'),
                    'remarks': record.get('remarks', ''),
                }
            )
            created.append(AttendanceRecordSerializer(obj).data)
        return Response({'created': len(created), 'records': created})
