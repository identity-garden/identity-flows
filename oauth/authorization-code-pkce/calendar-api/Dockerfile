FROM maven:3.9.16-eclipse-temurin-25 AS build
WORKDIR /workspace
COPY pom.xml .
COPY calendar-api/pom.xml calendar-api/pom.xml
RUN mvn -B -pl calendar-api -am dependency:go-offline
COPY calendar-api/src calendar-api/src
RUN mvn -B -pl calendar-api -am package -DskipTests

FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=build /workspace/calendar-api/target/calendar-api-0.1.0-SNAPSHOT.jar app.jar
EXPOSE 8090
ENTRYPOINT ["java", "-jar", "app.jar"]
