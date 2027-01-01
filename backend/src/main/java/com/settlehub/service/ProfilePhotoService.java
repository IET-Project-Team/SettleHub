package com.settlehub.service;

import com.settlehub.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.*;
import java.nio.file.*;
import java.util.Locale;

@Service
public class ProfilePhotoService {
    private static final int SIZE = 320;
    private final Path directory;
    private final UserRepository users;

    public ProfilePhotoService(UserRepository users, @Value("${app.photo-dir:.profile-photos}") String directory) {
        this.users = users;
        this.directory = Path.of(directory).toAbsolutePath();
    }

    // The client supplies neither a path nor a user ID. Keep this directory outside public assets.
    private Path path(String email) {
        var user = users.findByEmailIgnoreCase(email).orElseThrow();
        return directory.resolve(user.getId() + "-" + user.getCreatedAt().toEpochMilli() + ".jpg");
    }

    public byte[] read(String email) throws IOException {
        try {
            return Files.readAllBytes(path(email));
        } catch (NoSuchFileException absent) {
            return null;
        }
    }

    public void delete(String email) throws IOException {
        Files.deleteIfExists(path(email));
    }

    public byte[] save(String email, MultipartFile file) throws IOException {
        if (file.isEmpty() || file.getSize() > 2 * 1024 * 1024) {
            throw new IllegalArgumentException("Choose a non-empty photo up to 2 MB.");
        }
        byte[] bytes = thumbnail(decode(file));
        Path target = path(email);
        Files.createDirectories(directory);
        Path temp = Files.createTempFile(directory, "upload-", ".tmp");
        try {
            Files.write(temp, bytes);
            Files.move(temp, target, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } finally {
            Files.deleteIfExists(temp);
        }
        return bytes;
    }

    private BufferedImage decode(MultipartFile file) {
        try (var stream = file.getInputStream(); var input = new MemoryCacheImageInputStream(stream)) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw invalid();
            var reader = readers.next();
            try {
                String format = reader.getFormatName().toLowerCase(Locale.ROOT);
                if (!format.equals("jpeg") && !format.equals("png")) throw invalid();
                reader.setInput(input, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || width > 8192 || height > 8192 || (long) width * height > 16000000) {
                    throw new IllegalArgumentException("Use an image up to 16 megapixels and 8192 pixels per side.");
                }
                var params = reader.getDefaultReadParam();
                int sample = Math.max(1, Math.min(width, height) / SIZE);
                params.setSourceSubsampling(sample, sample, 0, 0);
                return reader.read(0, params);
            } finally {
                reader.dispose();
            }
        } catch (IOException | IndexOutOfBoundsException e) {
            throw invalid();
        }
    }

    private IllegalArgumentException invalid() {
        return new IllegalArgumentException("Choose a readable JPEG or PNG photo.");
    }

    private byte[] thumbnail(BufferedImage source) throws IOException {
        int side = Math.min(source.getWidth(), source.getHeight());
        int x = (source.getWidth() - side) / 2;
        int y = (source.getHeight() - side) / 2;
        var output = new BufferedImage(SIZE, SIZE, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = output.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            g.drawImage(source, 0, 0, SIZE, SIZE, x, y, x + side, y + side, Color.WHITE, null);
        } finally {
            g.dispose();
        }
        var bytes = new ByteArrayOutputStream();
        ImageIO.write(output, "jpg", bytes);
        return bytes.toByteArray();
    }
}
