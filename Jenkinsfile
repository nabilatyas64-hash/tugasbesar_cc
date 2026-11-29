pipeline {
    agent any

    environment {
        IMAGE = 'nightrunnerr/pendekin'
        TAG   = "${env.BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Test') {
            steps {
                // Stage "test" di Dockerfile menjalankan npm test.
                // Kalau ada test gagal, build image berhenti dan pipeline merah.
                bat "docker build --target test -t ${IMAGE}:test ."
            }
        }

        stage('Build Image') {
            steps {
                // Dua tag: nomor build (jejak versi) dan latest (dipakai compose.yaml)
                bat "docker build --target runtime -t ${IMAGE}:${TAG} -t ${IMAGE}:latest ."
            }
        }

        stage('Push Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub-cred',
                                                  usernameVariable: 'DH_USER',
                                                  passwordVariable: 'DH_PASS')]) {
                    // Kutip tunggal: password dibaca batch dari environment, bukan di-interpolasi Groovy
                    bat 'echo %DH_PASS%| docker login -u %DH_USER% --password-stdin'
                    bat "docker push ${IMAGE}:${TAG}"
                    bat "docker push ${IMAGE}:latest"
                }
            }
        }

        stage('Deploy') {
            steps {
                withCredentials([file(credentialsId: 'pendekin-env', variable: 'ENV_FILE')]) {
                    bat 'copy /Y "%ENV_FILE%" "%WORKSPACE%\\.env"'
                    bat 'docker compose pull app'
                    bat 'docker compose up -d --remove-orphans'
                }
            }
        }

        stage('Smoke Test') {
            steps {
                script {
                    // Tunggu aplikasi siap (maks. ~2.5 menit), /health harus 200
                    def health = ''
                    for (int i = 0; i < 30; i++) {
                        health = bat(returnStdout: true,
                                     script: '@curl.exe -s -o NUL -w "%%{http_code}" http://localhost:8000/health || echo 000').trim()
                        if (health == '200') {
                            break
                        }
                        sleep 5
                    }
                    echo "GET /health -> ${health}"
                    if (health != '200') {
                        error("Smoke test gagal: /health mengembalikan ${health}, seharusnya 200")
                    }

                    // /demo01 (data seed) harus redirect 302
                    def demo = bat(returnStdout: true,
                                   script: '@curl.exe -s -o NUL -w "%%{http_code}" http://localhost:8000/demo01 || echo 000').trim()
                    echo "GET /demo01 -> ${demo}"
                    if (demo != '302') {
                        error("Smoke test gagal: /demo01 mengembalikan ${demo}, seharusnya 302")
                    }
                }
            }
        }
    }

    post {
        success {
            echo "PIPELINE SUKSES - build #${env.BUILD_NUMBER}, image ${IMAGE}:${TAG}"
        }
        failure {
            echo "PIPELINE GAGAL - build #${env.BUILD_NUMBER}, cek stage yang merah di Stage View"
        }
        always {
            bat 'docker logout'
        }
    }
}
