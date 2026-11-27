# ── Stage 1: Build with Maven ─────────────────────────────────────────────────
FROM maven:3.9-eclipse-temurin-17-alpine AS builder

WORKDIR /app

# Copy pom first (layer cache for dependencies)
COPY pom.xml ./
RUN mvn dependency:go-offline -B

# Copy source and build
COPY src/ src/
RUN mvn package -DskipTests -B

# ── Stage 2: Runtime (slim JRE 17) ────────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine AS runtime

WORKDIR /app

# Create non-root user and install curl for healthchecks
RUN apk add --no-cache curl && addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy the fat JAR from builder
COPY --from=builder /app/target/*.jar app.jar

USER appuser

EXPOSE 8080

ENV SPRING_PROFILES_ACTIVE=prod

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
