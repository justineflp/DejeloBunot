package com.dejelobunot.secretsanta.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI secretSantaOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Dejelo Christmas Party Bunot API")
                        .description("Secret Santa name-draw REST API")
                        .version("1.0.0"));
    }
}
