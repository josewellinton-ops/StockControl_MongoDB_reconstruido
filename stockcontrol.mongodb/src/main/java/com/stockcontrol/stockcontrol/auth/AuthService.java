package com.stockcontrol.stockcontrol.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final String usuario;
    private final String senhaHash;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    public AuthService(
            @Value("${app.auth.username}") String usuario,
            @Value("${app.auth.password}") String senha
    ) {
        this.usuario = usuario;

        this.senhaHash = passwordEncoder.encode(senha);
    }

    public boolean autenticar(String usuarioInformado, String senhaInformada) {

        if (usuarioInformado == null || senhaInformada == null) {
            return false;
        }

        boolean usuarioCorreto = usuario.equals(usuarioInformado);

        boolean senhaCorreta =
                passwordEncoder.matches(senhaInformada, senhaHash);

        return usuarioCorreto && senhaCorreta;
    }
}