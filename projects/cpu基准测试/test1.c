#include <stdio.h>
#include <time.h>

int main(void) {
    printf("开始CPU基准测试1...\n");
    clock_t start = clock();

    double s = 0.0;
    for (long long i = 0; i < 5000000000LL; i++) {
        s += i * 0.1;
    }

    clock_t end = clock();
    double cost = (double)(end - start) / CLOCKS_PER_SEC;
    int score = (int)(15.0 / cost * 100 + 0.5);

    printf("耗时: %.2fs\n", cost);
    printf("数: %f\n", s);
    printf("评分为 %d\n", score);

    printf("CPU基准测试1完成\n\n");

    return 0;
}
