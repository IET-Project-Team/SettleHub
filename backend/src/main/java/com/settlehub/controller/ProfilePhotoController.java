package com.settlehub.controller;

import com.settlehub.service.ProfilePhotoService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.security.Principal;

@RestController
@RequestMapping("/api/profile/me/photo")
public class ProfilePhotoController {
    private final ProfilePhotoService photos;

    public ProfilePhotoController(ProfilePhotoService photos) {
        this.photos = photos;
    }

    @GetMapping
    public ResponseEntity<byte[]> get(Principal principal) throws IOException {
        return image(photos.read(principal.getName()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<byte[]> upload(Principal principal, @RequestParam("photo") MultipartFile file)
            throws IOException {
        return image(photos.save(principal.getName(), file));
    }

    @DeleteMapping
    public ResponseEntity<Void> remove(Principal principal) throws IOException {
        photos.delete(principal.getName());
        return ResponseEntity.noContent().build();
    }

    private ResponseEntity<byte[]> image(byte[] bytes) {
        if (bytes == null) return ResponseEntity.noContent().build();
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).cacheControl(CacheControl.noStore()).body(bytes);
    }
}
