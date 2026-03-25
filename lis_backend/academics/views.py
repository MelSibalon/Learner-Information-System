from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Subject, Section, Enrollment
from .serializers import SubjectSerializer, SectionSerializer, EnrollmentSerializer


class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['code', 'name', 'grade_level']
    ordering_fields = ['name', 'grade_level', 'code']

    def get_queryset(self):
        queryset = Subject.objects.all()
        grade_level = self.request.query_params.get('grade_level')
        if grade_level:
            queryset = queryset.filter(grade_level=grade_level)
        return queryset


class SectionViewSet(viewsets.ModelViewSet):
    queryset = Section.objects.all()
    serializer_class = SectionSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'grade_level', 'adviser']

    def get_queryset(self):
        queryset = Section.objects.all()
        grade_level = self.request.query_params.get('grade_level')
        school_year = self.request.query_params.get('school_year')
        if grade_level:
            queryset = queryset.filter(grade_level=grade_level)
        if school_year:
            queryset = queryset.filter(school_year=school_year)
        return queryset


class EnrollmentViewSet(viewsets.ModelViewSet):
    queryset = Enrollment.objects.select_related('learner', 'section').all()
    serializer_class = EnrollmentSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['learner__first_name', 'learner__last_name', 'section__name']

    def get_queryset(self):
        queryset = Enrollment.objects.select_related('learner', 'section').all()
        learner = self.request.query_params.get('learner')
        section = self.request.query_params.get('section')
        school_year = self.request.query_params.get('school_year')
        if learner:
            queryset = queryset.filter(learner_id=learner)
        if section:
            queryset = queryset.filter(section_id=section)
        if school_year:
            queryset = queryset.filter(school_year=school_year)
        return queryset
