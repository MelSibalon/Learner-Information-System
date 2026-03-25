from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Avg
from .models import Grade
from .serializers import GradeSerializer


class GradeViewSet(viewsets.ModelViewSet):
    queryset = Grade.objects.select_related('learner', 'subject', 'section').all()
    serializer_class = GradeSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['learner__first_name', 'learner__last_name', 'subject__name']
    ordering_fields = ['quarter', 'score', 'recorded_at']

    def get_queryset(self):
        queryset = Grade.objects.select_related('learner', 'subject', 'section').all()
        learner = self.request.query_params.get('learner')
        subject = self.request.query_params.get('subject')
        section = self.request.query_params.get('section')
        quarter = self.request.query_params.get('quarter')
        school_year = self.request.query_params.get('school_year')
        if learner:
            queryset = queryset.filter(learner_id=learner)
        if subject:
            queryset = queryset.filter(subject_id=subject)
        if section:
            queryset = queryset.filter(section_id=section)
        if quarter:
            queryset = queryset.filter(quarter=quarter)
        if school_year:
            queryset = queryset.filter(school_year=school_year)
        return queryset

    @action(detail=False, methods=['get'])
    def summary(self, request):
        avg = Grade.objects.aggregate(avg_score=Avg('score'))
        passed = Grade.objects.filter(score__gte=75).count()
        failed = Grade.objects.filter(score__lt=75).count()
        return Response({
            'average_score': round(avg['avg_score'] or 0, 2),
            'passed': passed,
            'failed': failed,
        })
