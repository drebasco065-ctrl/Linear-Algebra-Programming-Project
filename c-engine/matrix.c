#include "matrix.h"

/* Return 1 on success and 0 when dimensions or pointers are invalid. */

int spas_matrix_transpose(const double *input, int rows, int cols, double *output) {
    if (!input || !output || rows <= 0 || cols <= 0) return 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            output[c * rows + r] = input[r * cols + c];
    return 1;
}

int spas_matrix_vector_multiply(const double *matrix, int rows, int cols,
                                const double *vector, double *output) {
    if (!matrix || !vector || !output || rows <= 0 || cols <= 0) return 0;
    for (int r = 0; r < rows; r++) {
        output[r] = 0.0;
        for (int c = 0; c < cols; c++)
            output[r] += matrix[r * cols + c] * vector[c];
    }
    return 1;
}

int spas_matrix_add(const double *a, const double *b, int rows, int cols,
                    double *output) {
    if (!a || !b || !output || rows <= 0 || cols <= 0) return 0;
    for (int i = 0; i < rows * cols; i++) output[i] = a[i] + b[i];
    return 1;
}

/* These routines expect a complete numeric matrix.
   Missing grades should be handled before passing data to the C engine. */
int spas_student_averages(const double *grades, int students, int subjects,
                          double *averages) {
    if (!grades || !averages || students <= 0 || subjects <= 0) return 0;
    for (int r = 0; r < students; r++) {
        double sum = 0.0;
        for (int c = 0; c < subjects; c++) sum += grades[r * subjects + c];
        averages[r] = sum / subjects;
    }
    return 1;
}

int spas_subject_averages(const double *grades, int students, int subjects,
                          double *averages) {
    if (!grades || !averages || students <= 0 || subjects <= 0) return 0;
    for (int c = 0; c < subjects; c++) {
        double sum = 0.0;
        for (int r = 0; r < students; r++) sum += grades[r * subjects + c];
        averages[c] = sum / students;
    }
    return 1;
}
