package com.alquismart.application.service;

import com.alquismart.application.command.LoginCommand;
import com.alquismart.application.command.RegistrarUsuarioCommand;
import com.alquismart.domain.model.Usuario;
import com.alquismart.domain.repository.UsuarioRepositoryPort;
import com.alquismart.infrastructure.security.JwtService;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

@Service
public class AuthService {

    private final UsuarioRepositoryPort usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UsuarioRepositoryPort usuarioRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public Usuario registrar(RegistrarUsuarioCommand request) {
        if (usuarioRepository.existsByCorreo(request.correo())) {
            throw new IllegalArgumentException("Ya existe una cuenta con este correo.");
        }

        Usuario usuario = Usuario.registrar(request.nombre(), request.apellido(), request.dni(),
                request.correo(), request.telefono(), passwordEncoder.encode(request.password()));
        return usuarioRepository.save(usuario);
    }

    public Usuario login(LoginCommand request) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByCorreo(request.correo());
        if (usuarioOpt.isEmpty()) {
            throw new IllegalArgumentException("Correo o contraseña incorrectos.");
        }

        Usuario usuario = usuarioOpt.get();
        String almacenada = usuario.getPassword();
        boolean valida;
        if (almacenada != null && almacenada.startsWith("$2")) {
            valida = passwordEncoder.matches(request.password(), almacenada);
        } else {
            valida = almacenada != null && almacenada.equals(request.password());
            if (valida) {
                usuario.setPassword(passwordEncoder.encode(request.password()));
                usuario = usuarioRepository.save(usuario);
            }
        }
        if (!valida) {
            throw new IllegalArgumentException("Correo o contraseña incorrectos.");
        }
        return usuario;
    }

    public String crearToken(Usuario usuario) {
        return jwtService.generateToken(usuario.getCorreo());
    }
}
