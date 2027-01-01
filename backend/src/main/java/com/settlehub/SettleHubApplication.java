package com.settlehub;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@org.springframework.scheduling.annotation.EnableAsync
public class SettleHubApplication {
    public static void main(String[] args) {
        SpringApplication application = new SpringApplication(SettleHubApplication.class);
        // Reject unsafe combinations before Hibernate can open or update a database.
        application.addInitializers(context -> {
            var env = context.getEnvironment();
            if ((env.matchesProfiles("prod") && env.matchesProfiles("dev", "demo", "local"))
                    || (!env.matchesProfiles("dev") && env.matchesProfiles("demo", "local"))) {
                throw new IllegalStateException("Local and demo configurations require dev without prod");
            }
            for (String name : new String[]{"DB_URL", "DB_USERNAME", "DB_PASSWORD", "JWT_SECRET"}) {
                if (env.getProperty(name, "").isBlank()) {
                    throw new IllegalStateException("Missing required setting " + name);
                }
            }
            if (!env.matchesProfiles("dev")) {
                for (String name : new String[]{"SMTP_HOST", "SMTP_USERNAME", "SMTP_PASSWORD", "MAIL_FROM", "APP_PUBLIC_URL"}) {
                    if (env.getProperty(name, "").isBlank()) {
                        throw new IllegalStateException("Missing required setting " + name);
                    }
                }
                if (!env.getProperty("app.public-url", "").startsWith("https://")
                        || !env.getProperty("spring.mail.properties.mail.smtp.starttls.required", Boolean.class, true)) {
                    throw new IllegalStateException("HTTPS and SMTP STARTTLS are required");
                }
            }
            if (!env.matchesProfiles("dev") && (!env.getProperty("app.secure-cookie", Boolean.class, true)
                    || !"validate".equals(env.getProperty("spring.jpa.hibernate.ddl-auto")))) {
                throw new IllegalStateException("Production requires secure cookies and schema validation");
            }
        });
        application.run(args);
    }
}
