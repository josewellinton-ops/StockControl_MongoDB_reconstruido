package com.stockcontrol.stockcontrol.auth;

import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody Map<String, String> dados,
            HttpSession session
    ) {
        String usuario = dados.get("usuario");
        String senha = dados.get("senha");

        if (!authService.autenticar(usuario, senha)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensagem", "Usuário ou senha incorretos!"));
        }

        session.setAttribute("usuarioLogado", usuario);

        return ResponseEntity.ok(
                Map.of("mensagem", "Login realizado com sucesso!")
        );
    }

    @GetMapping("/status")
    public ResponseEntity<?> status(HttpSession session) {

        Object usuario = session.getAttribute("usuarioLogado");

        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensagem", "Usuário não autenticado!"));
        }

        return ResponseEntity.ok(Map.of("usuario", usuario));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {

        session.invalidate();

        return ResponseEntity.ok(
                Map.of("mensagem", "Sessão encerrada com sucesso!")
        );
    }
}