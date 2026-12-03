package com.alquismart.application.service;

import com.alquismart.application.command.LoginCommand;
import com.alquismart.application.command.RegistrarUsuarioCommand;
import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.model.Usuario;
import com.alquismart.domain.repository.UsuarioRepositoryPort;
import com.alquismart.domain.service.PasswordEncoderPort;
import com.alquismart.domain.service.TokenProviderPort;
import com.alquismart.domain.vo.CorreoElectronico;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthService {

    private final UsuarioRepositoryPort usuarioRepository;
    private final PasswordEncoderPort passwordEncoder;
    private final TokenProviderPort tokenProvider;

    public AuthService(UsuarioRepositoryPort usuarioRepository,
                       PasswordEncoderPort passwordEncoder,
                       TokenProviderPort tokenProvider) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    public Usuario registrar(RegistrarUsuarioCommand request) {
        if (request.password() == null || request.password().isBlank()) {
            throw new ReglaNegocioException("Nombre, apellido, correo y contraseña son obligatorios.");
        }
        CorreoElectronico correo = CorreoElectronico.of(request.correo());
        if (usuarioRepository.existsByCorreo(correo.valor())) {
            throw new ReglaNegocioException("Ya existe una cuenta con este correo.");
        }

        Usuario usuario = Usuario.registrar(
                request.nombre(),
                request.apellido(),
                request.dni(),
                correo.valor(),
                request.telefono(),
                passwordEncoder.encode(request.password())
        );
        return usuarioRepository.save(usuario);
    }

    public Usuario login(LoginCommand request) {
        if (request.correo() == null || request.correo().isBlank()
                || request.password() == null || request.password().isBlank()) {
            throw new ReglaNegocioException("Correo o contraseña incorrectos.");
        }

        String correoBuscado = request.correo().trim().toLowerCase();
        Optional<Usuario> usuarioOpt = usuarioRepository.findByCorreo(correoBuscado);
        if (usuarioOpt.isEmpty()) {
            usuarioOpt = usuarioRepository.findByCorreo(request.correo().trim());
        }
        if (usuarioOpt.isEmpty()) {
            throw new ReglaNegocioException("Correo o contraseña incorrectos.");
        }

        Usuario usuario = usuarioOpt.get();
        boolean valida;
        if (usuario.tienePasswordHasheado()) {
            valida = passwordEncoder.matches(request.password(), usuario.getPassword());
        } else {
            valida = usuario.getPassword() != null && usuario.getPassword().equals(request.password());
            if (valida) {
                usuario.migrarPasswordAHash(passwordEncoder.encode(request.password()));
                usuario = usuarioRepository.save(usuario);
            }
        }
        if (!valida) {
            throw new ReglaNegocioException("Correo o contraseña incorrectos.");
        }
        return usuario;
    }

    public String crearToken(Usuario usuario) {
        return tokenProvider.generarToken(usuario);
    }
}
