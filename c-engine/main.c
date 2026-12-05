#include <stdio.h>
#include "matrix.h"

/* Small native test program for the C Linear Algebra engine.
   Compile from the project folder:
   gcc c-engine/main.c c-engine/matrix.c -o spas_test
   Then run:
   .\spas_test
*/

int main(void) {
    const int students = 3, subjects = 3;
    const double grades[] = {
        1.50, 1.75, 2.00,
        1.25, 1.50, 1.75,
        2.00, 2.25, 1.50
    };
    const double weights[] = {0.40, 0.30, 0.30};
    double weighted[3] = {0};
    double student_avg[3] = {0};

    if (!spas_matrix_vector_multiply(grades, students, subjects, weights, weighted) ||
        !spas_student_averages(grades, students, subjects, student_avg)) {
        printf("Matrix calculation failed.\\n");
        return 1;
    }

    printf("SPAS - C Linear Algebra Engine Test\\n");
    printf("-----------------------------------\\n");
    for (int i = 0; i < students; i++)
        printf("Student %d: simple average = %.3f, weighted grade = %.3f\\n",
               i + 1, student_avg[i], weighted[i]);
    return 0;
}
