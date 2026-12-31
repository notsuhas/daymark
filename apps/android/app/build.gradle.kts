import java.net.URI
import java.util.Properties

plugins {
    alias(libs.plugins.android.application)
}

val ktlint = configurations.create("ktlint")

fun option(name: String): String = providers.gradleProperty("daymark.$name").get()

// The release key stays on one computer, outside the repo. See docs/release.md.
val signingFile =
    File(providers.systemProperty("user.home").get(), ".config/daymark/android/signing.properties")

android {
    namespace = "de.theclau.daymark"
    compileSdk =
        libs.versions.targetSdk
            .get()
            .toInt()

    defaultConfig {
        applicationId = option("applicationId")
        minSdk =
            libs.versions.minSdk
                .get()
                .toInt()
        targetSdk =
            libs.versions.targetSdk
                .get()
                .toInt()
        versionCode = 2
        versionName = "0.2.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        resValue("string", "app_name", option("appName"))
        manifestPlaceholders["serverHost"] = URI(option("server")).host
        buildConfigField("String", "SERVER", "\"${option("server")}\"")
    }

    buildFeatures {
        buildConfig = true
        resValues = true
    }

    signingConfigs {
        if (signingFile.exists()) {
            val saved = Properties().apply { signingFile.inputStream().use(::load) }

            create("release") {
                storeFile = signingFile.resolveSibling(saved.getProperty("storeFile"))
                storePassword = saved.getProperty("storePassword")
                keyAlias = saved.getProperty("keyAlias")
                keyPassword = saved.getProperty("keyPassword")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig = signingConfigs.findByName("release")
            // It only looks for Git in this folder, and the repo starts two folders up.
            vcsInfo.include = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    // Only Kotlin's reflection library reads these.
    packaging {
        resources.excludes += "**/*.kotlin_builtins"
    }

    // Google Play adds an encrypted list of libraries. Nobody else can read it, so leave it out.
    dependenciesInfo {
        includeInApk = false
        includeInBundle = false
    }

    lint {
        warningsAsErrors = true
        abortOnError = true
        // These fail on their own when Google releases something, without any change here.
        disable +=
            setOf(
                "AndroidGradlePluginVersion",
                "GradleDependency",
                "NewerVersionAvailable",
                "OldTargetApi",
            )
    }
}

kotlin {
    compilerOptions {
        allWarningsAsErrors = true
    }
}

dependencies {
    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.test.runner)
    androidTestImplementation(libs.androidx.test.uiautomator)
    ktlint(libs.ktlint)
}

val sources = fileTree("src") { include("**/*.kt") } + files("build.gradle.kts")

fun registerKtlint(
    name: String,
    vararg extra: String,
) = tasks.register<JavaExec>(name) {
    group = "verification"
    classpath = ktlint
    mainClass = "io.github.ktlint.core.Main"
    jvmArgs("--add-opens=java.base/java.lang=ALL-UNNAMED")
    args(*extra, "src/**/*.kt", "*.kts", "../*.kts")
    inputs.files(sources)
}

val ktlintCheck = registerKtlint("ktlintCheck")

registerKtlint("ktlintFormat", "--format")

val fileSizes =
    tasks.register("fileSizes") {
        group = "verification"
        description = "Keeps files under 250 lines and folders under 9 files."

        val files = sources
        val root = projectDir

        inputs.files(files)
        doLast {
            val long = files.filter { it.readLines().size > 250 }.map { "$it is over 250 lines" }
            val full =
                files
                    .groupBy { it.parentFile }
                    .filterValues { it.size > 8 }
                    .map { "${it.key.relativeTo(root)} has over 8 files" }

            check(long.isEmpty() && full.isEmpty()) { (long + full).joinToString("\n") }
        }
    }

tasks.named("check") {
    dependsOn(ktlintCheck, fileSizes)
}

if (!signingFile.exists()) {
    tasks.matching { it.name == "packageRelease" }.configureEach {
        doLast {
            logger.warn("This APK is unsigned, so it can't be installed. See docs/release.md.")
        }
    }
}
