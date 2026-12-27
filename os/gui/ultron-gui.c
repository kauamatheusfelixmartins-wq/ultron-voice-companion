/*
 * ULTRON OS - first graphical shell prototype
 * SDL2 + SDL2_ttf. No microphone, network, AI model or agent execution.
 */
#include <SDL.h>
#include <SDL_ttf.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>


#define STATUS_PATH_DEFAULT "/tmp/ultron/status.json"

static int json_number(const char *json, const char *key, int *value) {
    char needle[64];
    snprintf(needle, sizeof(needle), "\\"%s\\"", key);
    const char *p = strstr(json, needle);
    if (!p) return 0;
    p = strchr(p, ':');
    if (!p) return 0;
    char *end = NULL;
    long parsed = strtol(p + 1, &end, 10);
    if (end == p + 1 || parsed < 0 || parsed > 2147483647L) return 0;
    *value = (int)parsed;
    return 1;
}

static int read_status(const char *path, int values[5]) {
    FILE *file = fopen(path, "r");
    if (!file) return 0;
    char json[8192];
    size_t length = fread(json, 1, sizeof(json) - 1, file);
    int failed = ferror(file);
    fclose(file);
    if (failed || length == 0 || length == sizeof(json) - 1) return 0;
    json[length] = '\\0';
    return json_number(json, "total", &values[0]) &&
           json_number(json, "queued", &values[1]) &&
           json_number(json, "blocked", &values[2]) &&
           json_number(json, "done", &values[3]) &&
           json_number(json, "failed", &values[4]);
}

static void text(SDL_Renderer *r, TTF_Font *font, const char *s, int x, int y,
                 SDL_Color color) {
    SDL_Surface *surface = TTF_RenderUTF8_Blended(font, s, color);
    if (!surface) return;
    SDL_Texture *texture = SDL_CreateTextureFromSurface(r, surface);
    if (texture) {
        SDL_Rect dst = {x, y, surface->w, surface->h};
        SDL_RenderCopy(r, texture, NULL, &dst);
        SDL_DestroyTexture(texture);
    }
    SDL_FreeSurface(surface);
}


static void circle(SDL_Renderer *r, int cx, int cy, int radius, SDL_Color color) {
    SDL_SetRenderDrawColor(r, color.r, color.g, color.b, color.a);
    for (int dy = -radius; dy <= radius; ++dy) {
        int dx = 0;
        while ((dx + 1) * (dx + 1) + dy * dy <= radius * radius) ++dx;
        SDL_RenderDrawLine(r, cx - dx, cy + dy, cx + dx, cy + dy);
    }
}

static void draw_avatar_placeholder(SDL_Renderer *r, int cx, int cy) {
    SDL_Color cyan = {67, 210, 230, 255};
    SDL_Color face = {45, 65, 88, 255};
    SDL_Color glow = {115, 235, 245, 255};
    circle(r, cx, cy, 74, cyan);
    circle(r, cx, cy, 68, (SDL_Color){10, 14, 23, 255});
    circle(r, cx, cy, 48, face);
    circle(r, cx, cy - 7, 7, glow);
    circle(r, cx + 25, cy - 7, 7, glow);
    SDL_SetRenderDrawColor(r, 67, 210, 230, 255);
    SDL_RenderDrawLine(r, cx - 18, cy + 22, cx + 18, cy + 22);
}

static void panel(SDL_Renderer *r, int x, int y, int w, int h) {
    SDL_Rect rect = {x, y, w, h};
    SDL_SetRenderDrawColor(r, 24, 31, 45, 255);
    SDL_RenderFillRect(r, &rect);
    SDL_SetRenderDrawColor(r, 55, 72, 96, 255);
    SDL_RenderDrawRect(r, &rect);
}

int main(int argc, char **argv) {
    const char *status_path = STATUS_PATH_DEFAULT;
    if (argc == 3 && strcmp(argv[1], "--status") == 0) status_path = argv[2];
    else if (argc != 1) { fprintf(stderr, "Usage: %s [--status PATH]\\n", argv[0]); return 2; }
    if (SDL_Init(SDL_INIT_VIDEO) != 0) {
        fprintf(stderr, "SDL init: %s\n", SDL_GetError());
        return 1;
    }
    if (TTF_Init() != 0) {
        fprintf(stderr, "SDL_ttf init: %s\n", TTF_GetError());
        SDL_Quit();
        return 1;
    }
    const char *font_paths[] = {
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/TTF/DejaVuSans.ttf",
        NULL
    };
    TTF_Font *font = NULL;
    for (int i = 0; font_paths[i] && !font; ++i)
        font = TTF_OpenFont(font_paths[i], 18);
    if (!font) {
        fprintf(stderr, "ULTRON GUI: install a TTF font (DejaVu Sans).\n");
        TTF_Quit(); SDL_Quit(); return 2;
    }
    SDL_Window *window = SDL_CreateWindow("ULTRON OS",
        SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED, 960, 600,
        SDL_WINDOW_SHOWN | SDL_WINDOW_RESIZABLE);
    if (!window) {
        fprintf(stderr, "SDL window: %s\n", SDL_GetError());
        TTF_CloseFont(font); TTF_Quit(); SDL_Quit(); return 1;
    }
    SDL_SetWindowMinimumSize(window, 640, 480);
    SDL_Renderer *renderer = SDL_CreateRenderer(window, -1,
        SDL_RENDERER_ACCELERATED | SDL_RENDERER_PRESENTVSYNC);
    if (!renderer) renderer = SDL_CreateRenderer(window, -1, SDL_RENDERER_SOFTWARE);
    if (!renderer) {
        fprintf(stderr, "SDL renderer: %s\n", SDL_GetError());
        SDL_DestroyWindow(window); TTF_CloseFont(font); TTF_Quit(); SDL_Quit();
        return 1;
    }

    int running = 1;
    int status_values[5] = {0, 0, 0, 0, 0};
    int status_available = 0;
    Uint32 last_status_read = 0;
    while (running) {
        SDL_Event event;
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_QUIT) running = 0;
            if (event.type == SDL_KEYDOWN && event.key.keysym.sym == SDLK_ESCAPE)
                running = 0;
        }
        if (SDL_GetTicks() - last_status_read >= 1000) {
            status_available = read_status(status_path, status_values);
            last_status_read = SDL_GetTicks();
        }
        int width, height;
        SDL_GetRendererOutputSize(renderer, &width, &height);
        SDL_SetRenderDrawColor(renderer, 10, 14, 23, 255);
        SDL_RenderClear(renderer);
        SDL_Color white = {238, 243, 250, 255};
        SDL_Color muted = {150, 166, 188, 255};
        SDL_Color cyan = {67, 210, 230, 255};
        text(renderer, font, "U L T R O N", 28, 22, cyan);
        text(renderer, font, "PERSONAL AI OPERATING SYSTEM", 28, 56, muted);
        panel(renderer, 24, 100, width - 48, 112);
        text(renderer, font, "SYSTEM STATUS", 44, 118, cyan);
        text(renderer, font, "Core: prototype     AI: not configured     Voice: disabled",
             44, 158, white);
        int left_w = (width - 68) / 2;
        panel(renderer, 24, 232, left_w, height - 256);
        panel(renderer, 44 + left_w, 232, left_w, height - 256);
        text(renderer, font, "AGENT TEAM", 44, 250, cyan);
        char status_line[160];
        if (status_available) {
            snprintf(status_line, sizeof(status_line), "Tasks: %d | queued: %d | blocked: %d",
                     status_values[0], status_values[1], status_values[2]);
            text(renderer, font, status_line, 44, 290, white);
            snprintf(status_line, sizeof(status_line), "done: %d | failed: %d",
                     status_values[3], status_values[4]);
            text(renderer, font, status_line, 44, 318, muted);
        } else {
            text(renderer, font, "Task status: unavailable (generate status.json)",
                 44, 290, white);
        }
        text(renderer, font, "Commander  Planner  Researcher", 44, 358, muted);
        text(renderer, font, "Developer  Executor  Analyst", 44, 390, muted);
        text(renderer, font, "Memory  Verifier  Communicator", 44, 422, muted);
        text(renderer, font, "AVATAR", 64 + left_w, 250, cyan);
        draw_avatar_placeholder(renderer, 64 + left_w + 105, 370);
        text(renderer, font, "3D avatar: planned", 64 + left_w, 290, white);
        text(renderer, font, "This panel will host the low-poly character.",
             64 + left_w, 326, muted);
        text(renderer, font, "Privacy: microphone and network are OFF.",
             64 + left_w, 358, muted);
        SDL_RenderPresent(renderer);
    }
    SDL_DestroyRenderer(renderer); SDL_DestroyWindow(window);
    TTF_CloseFont(font); TTF_Quit(); SDL_Quit();
    return 0;
}
