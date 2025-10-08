import { Physics, Scene } from "phaser";
import Player from "../entities/player";
import Obstacle from "../entities/obstacles";
import GameOverView from "../ui/game-over.view";

export default class GameScene extends Scene {

    private player?: Player

    private obstacleCollisionGroup?: Physics.Arcade.Group

    private obstacles: Array<Obstacle>

    private spaceBetweenObstacles = 400

    private isGameOver = false
    private score = 0

    constructor() {
        super({ key: 'game-scene' })

        this.obstacles = []
    }

    preload() {

    }
    create() {
        this.isGameOver = false
        this.obstacles = []
        this.score = 0

        this.player = new Player(this)

        this.obstacleCollisionGroup = this.physics.add.group({
            immovable: true,
            allowGravity: false
        })

        this.physics.add.collider(this.player, this.obstacleCollisionGroup, this.
            onCollision.bind(this))

        this.spawnObstacle()
        this.spawnObstacle()
        this.spawnObstacle()
    }

    update() {

        if (this.isGameOver) {
            return
        }

        if (this.player!.y < 0 || this.player!.y > (this.game.config.height as number)) {
            this.onCollision()
        }

        this.player?.update()

        this.cameras.main.scrollX = this.player!.x - 100

        if (this.obstacles[0].x + this.obstacles[0].width / 2 < this.cameras.main.scrollX) {
            this.obstacles[0].destroy()
            this.obstacles.splice(0, 1)

            this.spawnObstacle()
        }

        if (this.obstacles[0].hasGivenScore == false && this.obstacles[0].x < this.player!.x) {
            this.score++
            this.obstacles[0].hasGivenScore = true
        }

    }
    spawnObstacle() {
        let x = (this.game.config.width as number) + this.spaceBetweenObstacles
        if (this.obstacles.length > 0) {
            x = this.obstacles[this.obstacles.length - 1].x + this.spaceBetweenObstacles
        }

        const obstacle = new Obstacle(this, x, this.obstacleCollisionGroup!)
        this.obstacles.push(obstacle)
    }

    private onCollision() {
        this.isGameOver = true
        this.player!.kill()

        new GameOverView(this, this.score, () => {
            this.scene.restart()
        })
    }
}