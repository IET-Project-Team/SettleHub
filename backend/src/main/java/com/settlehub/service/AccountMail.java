package com.settlehub.service;

import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.UUID;

@Component
public class AccountMail {
    public record Message(String to, String subject, String text) {
        @Override public String toString() { return "Account email [redacted]"; }
    }

    private final ObjectProvider<JavaMailSender> sender;
    private final String from;
    private final boolean preview;

    public AccountMail(ObjectProvider<JavaMailSender> sender, Environment env,
                       @Value("${app.mail-from}") String from) {
        this.sender = sender;
        this.from = from;
        this.preview = env.matchesProfiles("dev") && env.getProperty("spring.mail.host", "").isBlank();
    }

    @Async
    @TransactionalEventListener
    public void deliver(Message message) {
        try {
            if (preview) {
                Path folder = Files.createDirectories(Path.of(".local-mail"));
                Path file = folder.resolve(System.currentTimeMillis() + "-" + UUID.randomUUID() + ".txt");
                Files.writeString(file, "To: " + message.to() + "\nSubject: " + message.subject()
                        + "\n\n" + message.text(), StandardOpenOption.CREATE_NEW);
                return;
            }
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(from);
            mail.setTo(message.to());
            mail.setSubject(message.subject());
            mail.setText(message.text());
            sender.getObject().send(mail);
        } catch (IOException | RuntimeException error) {
            // Mail exceptions may contain credentials, recipient addresses or tokens.
            LoggerFactory.getLogger(AccountMail.class).error("Account email delivery failed ({})",
                    error.getClass().getSimpleName());
        }
    }
}
