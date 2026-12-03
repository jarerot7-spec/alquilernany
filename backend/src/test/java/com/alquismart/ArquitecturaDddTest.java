package com.alquismart;

import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertTrue;

class ArquitecturaDddTest {

    private static final Path MAIN_JAVA = Path.of("src", "main", "java", "com", "alquismart");

    @Test
    void capaDomainNoDependeDeCapasExternasNiFrameworks() throws IOException {
        List<Path> archivosDomain = listarJava(MAIN_JAVA.resolve("domain"));
        assertTrue(!archivosDomain.isEmpty(), "Deben existir clases en la capa domain");

        for (Path archivo : archivosDomain) {
            String contenido = Files.readString(archivo);
            assertSinImport(archivo, contenido, "com.alquismart.application.");
            assertSinImport(archivo, contenido, "com.alquismart.infrastructure.");
            assertSinImport(archivo, contenido, "com.alquismart.presentation.");
            assertSinImport(archivo, contenido, "org.springframework.");
            assertSinImport(archivo, contenido, "jakarta.persistence.");
            assertSinImport(archivo, contenido, "lombok.Setter");
        }
    }

    @Test
    void capaApplicationNoDependeDeInfrastructureNiPresentation() throws IOException {
        List<Path> archivosApplication = listarJava(MAIN_JAVA.resolve("application"));
        assertTrue(!archivosApplication.isEmpty(), "Deben existir clases en la capa application");

        for (Path archivo : archivosApplication) {
            String contenido = Files.readString(archivo);
            assertSinImport(archivo, contenido, "com.alquismart.infrastructure.");
            assertSinImport(archivo, contenido, "com.alquismart.presentation.");
            assertSinImport(archivo, contenido, "jakarta.persistence.");
            assertSinImport(archivo, contenido, "org.springframework.security.");
        }
    }

    private static List<Path> listarJava(Path raiz) throws IOException {
        try (Stream<Path> stream = Files.walk(raiz)) {
            return stream.filter(p -> p.toString().endsWith(".java")).toList();
        }
    }

    private static void assertSinImport(Path archivo, String contenido, String prefijoProhibido) {
        boolean contiene = contenido.lines()
                .map(String::trim)
                .anyMatch(linea -> linea.startsWith("import " + prefijoProhibido));
        assertTrue(!contiene,
                () -> "Violación de arquitectura DDD en " + archivo + ": importa " + prefijoProhibido);
    }
}
