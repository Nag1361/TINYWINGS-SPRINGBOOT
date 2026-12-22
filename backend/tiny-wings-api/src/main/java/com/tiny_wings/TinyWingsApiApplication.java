package com.tiny_wings;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class TinyWingsApiApplication {

	public static void main(String[] args) {
		SpringApplication.run(TinyWingsApiApplication.class, args);
	}

}
