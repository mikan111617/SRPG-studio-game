
var RestScene = defineObject(BaseScene,
{
	_loadSaveScreen: null,

	setSceneData: function() {
		this._prepareSceneMemberData();
		this._completeSceneMemberData();
	},
	
	moveSceneCycle: function() {
		if (SceneManager.isScreenClosed(this._loadSaveScreen)) {
			this._doEndAction();
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	drawSceneCycle: function() {
		root.getGraphicsManager().fill(0x0);
	},
	
	_prepareSceneMemberData: function() {
	},
	
	_completeSceneMemberData: function() {
		var screenParam;
		
		Miscellaneous.recoveryUnitList();
		
		if (!root.getSceneController().isSaveFileLoad() && root.getSceneController().isSaveScreenDisplayable()) {
			screenParam = this._createLoadSaveParam();
			
			this._loadSaveScreen = createObject(LoadSaveScreen);
			SceneManager.addScreen(this._loadSaveScreen, screenParam);		
		}
	},
	
	_doEndAction: function() {
		var mapId = root.getSceneController().getNextMapId();
		
		// 前マップのBGMを次のマップに持ち越さない
		MediaControl.resetMusicList();
		
		root.getSceneController().startNewMap(mapId);
		root.changeScene(SceneType.BATTLESETUP);
	},
	
	_createLoadSaveParam: function() {
		var screenParam = ScreenBuilder.buildLoadSave();
		
		screenParam.isLoad = false;
		screenParam.scene = SceneType.REST;
		screenParam.mapId = root.getSceneController().getNextMapId();
		
		return screenParam;
	}
}
);
