#ifndef SPAS_MATRIX_H
#define SPAS_MATRIX_H

/* Core Linear Algebra routines used by SPAS.
   Matrix values are stored in row-major order. */

int spas_matrix_transpose(const double *input, int rows, int cols, double *output);
int spas_matrix_vector_multiply(const double *matrix, int rows, int cols,
                                const double *vector, double *output);
int spas_matrix_add(const double *a, const double *b, int rows, int cols,
                    double *output);
int spas_student_averages(const double *grades, int students, int subjects,
                          double *averages);
int spas_subject_averages(const double *grades, int students, int subjects,
                          double *averages);

#endif
