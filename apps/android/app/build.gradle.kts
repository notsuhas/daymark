plugins {
    alias(libs.plugins.android.application)
}

val ktlint = configurations.create("ktlint")

android {
    namespace = "de.theclau.daymark"
    compileSdk =
        libs.versions.targetSdk
            .get()
            .toInt()

    defaultConfig {
        applicationId = "de.theclau.daymark"
        minSdk =
            libs.versions.minSdk
                .get()
                .toInt()
        targetSdk =
            libs.versions.targetSdk
                .get()
                .toInt()
        versionCode = 1
        versionName = "0.1.0"
    }

    buildFeatures {
        buildConfig = true
    }

    // The real key comes from the environment and is never in the repo. See docs/release.md.
    val keystore = providers.environmentVariable("DAYMARK_KEYSTORE")

    signingConfigs {
        if (keystore.isPresent) {
            create("release") {
                storeFile = file(keystore.get())
                storePassword = providers.environmentVariable("DAYMARK_KEYSTORE_PASSWORD").get()
                keyAlias = providers.environmentVariable("DAYMARK_KEY_ALIAS").get()
                keyPassword = providers.environmentVariable("DAYMARK_KEY_PASSWORD").get()
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
            signingConfig =
                when {
                    keystore.isPresent -> {
                        signingConfigs.getByName("release")
                    }

                    providers.gradleProperty("debugSigned").isPresent -> {
                        signingConfigs
                            .getByName("debug")
                    }

                    else -> {
                        null
                    }
                }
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
