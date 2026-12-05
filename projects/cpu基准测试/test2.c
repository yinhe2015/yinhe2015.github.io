#include <stdio.h>
#include <time.h>
#include <math.h>

int main(void) {
    int max_cost = 15;

    printf("开始CPU基准测试2...\n");
    clock_t start = clock();

    double s = 0.0;
    for (long long i = 0; i < 5000000000LL; i++){
        s += sqrt(i);
    }

    clock_t end = clock();
    double cost = (double)(end - start) / CLOCKS_PER_SEC;
    int score = (int)(15.0 / cost * 100 + 0.5);

    printf("耗时: %.2fs\n", cost);
    printf("数: %f\n", s);
    printf("评分为 %d\n", score);

    printf("CPU基准测试2完成\n\n");

    return 0;
}
