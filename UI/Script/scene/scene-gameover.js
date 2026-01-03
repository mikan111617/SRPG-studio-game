
var GameOverMode = {
	FADEOUT: 0,
	MAIN: 1
};

var GameOverScene = defineObject(BaseScene,
{
	_transition: null,
	_isBackDraw: false,
	
	setSceneData: function() {
		this._prepareSceneMemberData();
		this._completeSceneMemberData();
	},
	
	moveSceneCycle: function() {
		var mode = this.getCycleMode();
		var result = MoveResult.CONTINUE;
		
		this._moveCommonAnimation();
		
		if (mode === GameOverMode.FADEOUT) {
			result = this._moveFadeout();
		}
		else if (mode === GameOverMode.MAIN) {
			result = this._moveMain();
		}
		
		return result;
	},
	
	drawSceneCycle: function() {
		var mode = this.getCycleMode();
		
		MapLayer.drawUnitLayer();
		
		this._transition.drawTransition();
		
		if (this._isBackDraw || mode === GameOverMode.MAIN) {
			this._drawMain();
		}
	},
	
	_prepareSceneMemberData: function() {
		this._transition = createObject(SystemTransition);
		this._isBackDraw = false;
	},
	
	_completeSceneMemberData: function() {
		this._transition.enableDoubleFade();
		this._transition.setFadeSpeed(3);
		this._transition.setDestOut();
		
		MediaControl.musicPlayNew(root.querySoundHandle('gameovermusic'));
		
		this.changeCycleMode(GameOverMode.FADEOUT);
	},
	
	_moveCommonAnimation: function() {
		MapLayer.moveMapLayer();
		return MoveResult.CONTINUE;
	},
	
	_moveFadeout: function() {
		if (this._transition.moveTransition() !== MoveResult.CONTINUE) {
			this.changeCycleMode(GameOverMode.MAIN);
		}
		else {
			if (!this._isBackDraw && this._transition.isOneFadeLast()) {
				this._isBackDraw = true;
				root.resetVisualEventObject();
			}
		}
		
		return MoveResult.CONTINUE;
	},
	
	_moveMain: function() {
		if (InputControl.isSelectAction()) {
			root.resetGame();
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	_drawMain: function() {
		var handle = root.queryGraphicsHandle('gameoverback');
		var pic = GraphicsRenderer.getGraphics(handle, GraphicsType.SCREENBACK);
		
		if (pic !== null) {
			pic.drawStretchParts(0, 0, root.getGameAreaWidth(), root.getGameAreaHeight(), 0, 0, pic.getWidth(), pic.getHeight());
		}
	}
}
);
