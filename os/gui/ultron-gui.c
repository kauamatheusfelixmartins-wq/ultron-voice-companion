/*
 * ORION OS - textured graphical shell prototype
 * SDL2 + SDL2_ttf. Local speech output is triggered by the V key.
 */
#include <SDL.h>
#include <SDL_ttf.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

#define STATUS_PATH_DEFAULT "/tmp/orion/status.json"

static int json_number(const char *json, const char *key, int *value) {
    char needle[64];
    snprintf(needle, sizeof(needle), "\"%s\"", key);
    const char *p = strstr(json, needle);
    if (!p || !(p = strchr(p, ':'))) return 0;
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
    json[length] = '\0';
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

static void fill_gradient(SDL_Renderer *r, int w, int h) {
    for (int y = 0; y < h; y += 2) {
        Uint8 shade = (Uint8)(13 + (y * 10 / (h > 0 ? h : 1)));
        SDL_SetRenderDrawColor(r, shade - 3, shade, shade + 12, 255);
        SDL_RenderDrawLine(r, 0, y, w, y);
    }
    /* Fine scan-line texture and a restrained technical grid. */
    SDL_SetRenderDrawColor(r, 65, 105, 135, 22);
    for (int x = 0; x < w; x += 48) SDL_RenderDrawLine(r, x, 0, x, h);
    for (int y = 0; y < h; y += 48) SDL_RenderDrawLine(r, 0, y, w, y);
    for (int i = 0; i < 90; ++i) {
        int x = (i * 137 + 31) % (w > 1 ? w : 1);
        int y = (i * 83 + 17) % (h > 1 ? h : 1);
        SDL_SetRenderDrawColor(r, 110, 190, 220, 55);
        SDL_RenderDrawPoint(r, x, y);
    }
}

static void circle(SDL_Renderer *r, int cx, int cy, int radius, SDL_Color color) {
    SDL_SetRenderDrawColor(r, color.r, color.g, color.b, color.a);
    for (int dy = -radius; dy <= radius; ++dy) {
        int dx = 0;
        while ((dx + 1) * (dx + 1) + dy * dy <= radius * radius) ++dx;
        SDL_RenderDrawLine(r, cx - dx, cy + dy, cx + dx, cy + dy);
    }
}

static void ring(SDL_Renderer *r, int cx, int cy, int radius, SDL_Color c) {
    SDL_SetRenderDrawColor(r, c.r, c.g, c.b, c.a);
    for (int a = 0; a < 360; a += 2) {
        double rad = a * 3.141592653589793 / 180.0;
        SDL_RenderDrawPoint(r, cx + (int)(cos(rad) * radius),
                            cy + (int)(sin(rad) * radius));
    }
}

static void draw_avatar(SDL_Renderer *r, int cx, int cy) {
    int pulse = (int)((SDL_GetTicks() / 55) % 12);
    /* Layered light rings and shaded face are a 2D placeholder, not 3D. */
    ring(r, cx, cy, 82 + pulse, (SDL_Color){35, 170, 205, 210});
    ring(r, cx, cy, 76, (SDL_Color){18, 75, 103, 255});
    circle(r, cx, cy, 70, (SDL_Color){7, 18, 31, 255});
    circle(r, cx, cy, 60, (SDL_Color){28, 65, 87, 255});
    circle(r, cx - 9, cy - 12, 43, (SDL_Color){55, 104, 126, 255});
    circle(r, cx + 3, cy + 13, 37, (SDL_Color){28, 54, 76, 255});
    circle(r, cx - 22, cy - 8, 7, (SDL_Color){100, 238, 250, 255});
    circle(r, cx + 22, cy - 8, 7, (SDL_Color){100, 238, 250, 255});
    SDL_SetRenderDrawColor(r, 93, 219, 236, 255);
    SDL_RenderDrawLine(r, cx - 15, cy + 23, cx + 15, cy + 23);
    SDL_SetRenderDrawColor(r, 120, 220, 240, 100);
    SDL_RenderDrawLine(r, cx - 40, cy - 43, cx - 18, cy - 54);
}

static void panel(SDL_Renderer *r, int x, int y, int w, int h) {
    SDL_Rect rect = {x, y, w, h};
    SDL_SetRenderDrawColor(r, 16, 29, 44, 238);
    SDL_RenderFillRect(r, &rect);
    SDL_SetRenderDrawColor(r, 31, 83, 108, 255);
    SDL_RenderDrawRect(r, &rect);
    SDL_SetRenderDrawColor(r, 75, 178, 202, 110);
    SDL_RenderDrawLine(r, x + 12, y + 1, x + w - 12, y + 1);
}

static void metric(SDL_Renderer *r, TTF_Font *font, int x, int y,
                   const char *label, int value) {
    char number[32];
    snprintf(number, sizeof(number), "%d", value);
    text(r, font, label, x, y, (SDL_Color){145, 174, 193, 255});
    text(r, font, number, x, y + 24, (SDL_Color){225, 246, 252, 255});
}

int main(int argc, char **argv) {
    const char *status_path = STATUS_PATH_DEFAULT;
    if (argc == 3 && strcmp(argv[1], "--status") == 0) status_path = argv[2];
    else if (argc != 1) {
        fprintf(stderr, "Usage: %s [--status PATH]\n", argv[0]);
        return 2;
    }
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
        "/usr/share/fonts/TTF/DejaVuSans.ttf", NULL
    };
    TTF_Font *font = NULL;
    for (int i = 0; font_paths[i] && !font; ++i) font = TTF_OpenFont(font_paths[i], 17);
    if (!font) {
        fprintf(stderr, "ORION GUI: install DejaVu Sans TTF font.\n");
        TTF_Quit(); SDL_Quit(); return 2;
    }
    SDL_Window *window = SDL_CreateWindow("ORION OS",
        SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED, 1024, 640,
        SDL_WINDOW_SHOWN | SDL_WINDOW_RESIZABLE);
    if (!window) {
        fprintf(stderr, "SDL window: %s\n", SDL_GetError());
        TTF_CloseFont(font); TTF_Quit(); SDL_Quit(); return 1;
    }
    SDL_SetWindowMinimumSize(window, 360, 600);
    SDL_Renderer *renderer = SDL_CreateRenderer(window, -1,
        SDL_RENDERER_ACCELERATED | SDL_RENDERER_PRESENTVSYNC);
    if (!renderer) renderer = SDL_CreateRenderer(window, -1, SDL_RENDERER_SOFTWARE);
    if (!renderer) {
        fprintf(stderr, "SDL renderer: %s\n", SDL_GetError());
        SDL_DestroyWindow(window); TTF_CloseFont(font); TTF_Quit(); SDL_Quit();
        return 1;
    }

    int running = 1, status_values[5] = {0, 0, 0, 0, 0};
    int status_available = 0;
    Uint32 last_status_read = 0;
    while (running) {
        SDL_Event event;
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_QUIT) running = 0;
            if (event.type == SDL_KEYDOWN && event.key.keysym.sym == SDLK_ESCAPE)
                running = 0;
            if (event.type == SDL_KEYDOWN && event.key.keysym.sym == SDLK_v)
                (void)system("/usr/bin/orion-speak \"Oi! Que bom ter você por aqui. Eu sou o ORION. Pode falar comigo quando quiser.\" >/dev/null 2>&1 &");
            if (event.type == SDL_MOUSEBUTTONDOWN && event.button.button == SDL_BUTTON_LEFT) {
                int ww, hh;
                SDL_GetWindowSize(window, &ww, &hh);
                if (event.button.x >= 16 && event.button.x <= ww - 16 &&
                    event.button.y >= hh - 58 && event.button.y <= hh - 12)
                    (void)system("/usr/bin/orion-speak \"Oi! Que bom ter você por aqui. Eu sou o ORION. Pode falar comigo quando quiser.\" >/dev/null 2>&1 &");
            }
        }
        if (SDL_GetTicks() - last_status_read >= 1000) {
            status_available = read_status(status_path, status_values);
            last_status_read = SDL_GetTicks();
        }
        int width, height;
        SDL_GetRendererOutputSize(renderer, &width, &height);
        fill_gradient(renderer, width, height);
        SDL_Color white = {232, 243, 250, 255};
        SDL_Color muted = {145, 170, 190, 255};
        SDL_Color cyan = {78, 218, 238, 255};

        if (width < 700) {
            /* Portrait/mobile layout: one readable column and a touch voice control. */
            text(renderer, font, "O R I O N   O S", 18, 14, cyan);
            text(renderer, font, "COMPUTACAO PESSOAL", 18, 43, muted);
            text(renderer, font, "PREVIA LOCAL  |  SERVICOS LIMITADOS", 18, 70, muted);

            panel(renderer, 16, 104, width - 32, 86);
            text(renderer, font, "RESUMO DO SISTEMA", 30, 116, cyan);
            text(renderer, font, "Nucleo: prototipo", 30, 151, white);
            text(renderer, font, "IA: nao configurada", 30, 169, muted);

            int content_w = width - 32;
            int agent_y = 204;
            int agent_h = height >= 760 ? 210 : 125;
            panel(renderer, 16, agent_y, content_w, agent_h);
            text(renderer, font, "REDE DE AGENTES", 30, agent_y + 14, cyan);
            if (status_available) {
                char line1[100], line2[100];
                snprintf(line1, sizeof(line1), "Tarefas %d | Fila %d | Bloqueadas %d",
                         status_values[0], status_values[1], status_values[2]);
                snprintf(line2, sizeof(line2), "Concluidas %d | Falharam %d",
                         status_values[3], status_values[4]);
                text(renderer, font, line1, 30, agent_y + 50, white);
                text(renderer, font, line2, 30, agent_y + 80, white);
            } else {
                text(renderer, font, "Status indisponivel", 30, agent_y + 52, white);
                text(renderer, font, "Aguardando servico", 30, agent_y + 82, muted);
            }
            if (height >= 760) {
                text(renderer, font, "Comandante / Planejador / Pesquisador", 30, agent_y + 126, muted);
                text(renderer, font, "Programador / Executor / Analista", 30, agent_y + 154, muted);
                text(renderer, font, "Memoria / Verificador / Comunicador", 30, agent_y + 182, muted);
            }

            int avatar_y = agent_y + agent_h + 14;
            int avatar_h = height - avatar_y - 78;
            if (avatar_h < 150) avatar_h = 150;
            panel(renderer, 16, avatar_y, content_w, avatar_h);
            text(renderer, font, "AVATAR ORION", 30, avatar_y + 12, cyan);
            draw_avatar(renderer, width / 2, avatar_y + (avatar_h > 210 ? 112 : 90));
            text(renderer, font, "Identidade 2D - modelo 3D planejado",
                 30, avatar_y + avatar_h - 48, muted);
            text(renderer, font, "Privacidade: microfone e rede DESLIGADOS",
                 30, avatar_y + avatar_h - 25, muted);

            SDL_Rect voice = {16, height - 58, width - 32, 44};
            SDL_SetRenderDrawColor(renderer, 15, 104, 130, 255);
            SDL_RenderFillRect(renderer, &voice);
            SDL_SetRenderDrawColor(renderer, 92, 220, 238, 255);
            SDL_RenderDrawRect(renderer, &voice);
            text(renderer, font, "TOQUE PARA OUVIR ORION", width / 2 - 82, height - 46, white);
        } else {
            text(renderer, font, "O R I O N   O S", 28, 20, cyan);
            text(renderer, font, "COMPUTACAO PESSOAL  /  CONSOLE DO SISTEMA", 28, 52, muted);
            text(renderer, font, "VERSAO DE TESTE  |  SERVICOS LOCAIS", width - 355, 28, muted);
            text(renderer, font, "VOZ: TECLA V  |  SAIR: ESC", width - 355, 58, cyan);

            panel(renderer, 24, 92, width - 48, 104);
            text(renderer, font, "RESUMO DO SISTEMA", 44, 108, cyan);
            text(renderer, font, "Nucleo: prototipo", 44, 148, white);
            text(renderer, font, "IA: nao configurada", 250, 148, muted);
            text(renderer, font, "Voz: pressione V para ouvir", 545, 148, muted);

            int left_w = (width - 68) / 2;
            int card_y = 216, card_h = height - 240;
            panel(renderer, 24, card_y, left_w, card_h);
            panel(renderer, 44 + left_w, card_y, left_w, card_h);
            text(renderer, font, "REDE DE AGENTES", 44, card_y + 18, cyan);
            if (status_available) {
                metric(renderer, font, 44, card_y + 58, "TAREFAS", status_values[0]);
                metric(renderer, font, 190, card_y + 58, "NA FILA", status_values[1]);
                metric(renderer, font, 310, card_y + 58, "BLOQUEADAS", status_values[2]);
                metric(renderer, font, 44, card_y + 126, "CONCLUIDAS", status_values[3]);
                metric(renderer, font, 190, card_y + 126, "FALHARAM", status_values[4]);
            } else {
                text(renderer, font, "Status indisponivel", 44, card_y + 65, white);
                text(renderer, font, "Aguardando status do sistema", 44, card_y + 98, muted);
            }
            text(renderer, font, "Comandante / Planejador / Pesquisador", 44, card_y + 205, muted);
            text(renderer, font, "Programador / Executor / Analista", 44, card_y + 237, muted);
            text(renderer, font, "Memoria / Verificador / Comunicador", 44, card_y + 269, muted);

            int right_x = 64 + left_w;
            text(renderer, font, "AVATAR ORION", right_x, card_y + 18, cyan);
            draw_avatar(renderer, right_x + left_w / 2 - 20, card_y + (card_h > 300 ? 150 : 112));
            text(renderer, font, "Previa da identidade visual", right_x, card_y + (card_h > 300 ? 258 : 205), white);
            text(renderer, font, "Previa 2D - modelo 3D futuro", right_x, card_y + (card_h > 300 ? 290 : 232), muted);
            text(renderer, font, "Privacidade: microfone e rede DESLIGADOS", right_x, card_y + (card_h > 300 ? 322 : 259), muted);
        }
        SDL_RenderPresent(renderer);
    }
    SDL_DestroyRenderer(renderer); SDL_DestroyWindow(window);
    TTF_CloseFont(font); TTF_Quit(); SDL_Quit();
    return 0;
}
