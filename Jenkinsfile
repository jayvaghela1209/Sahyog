pipeline {
    agent {
        label 'jay'
    }
    
    stages {
        stage ('CodeClone'){
            steps {
                echo "This stage is cloning the code"
                git url: "https://github.com/jayvaghela1209/Sahyog.git", branch: "main"
            }
        }
        stage ('Build Code'){
            steps{
                echo "This stage is building the code"
                sh "docker build -t sahyog:v1 ."
            }
        }
        stage ('Docker Push'){
            steps{
                echo "This stage is Push on docker DockerHub"
                withCredentials([usernamePassword(
                        credentialsId: 'DockerHubCred',
                        usernameVariable: 'DockerUser',
                        passwordVariable: 'DockerPass'
                 )]){       
                        sh "docker image tag sahyog:v1 ${DockerUser}/sahyog:v1"
                        sh "docker login -u ${DockerUser} -p ${DockerPass}"
                        sh "docker push ${DockerUser}/sahyog:v1"
                 }
            }
        }
        stage ('Deploy'){
            steps{
                echo "This stage is deploying the Container"
                sh "docker compose down && docker compose up --build -d"
            }
        }
    }
}
