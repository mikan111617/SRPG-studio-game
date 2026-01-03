
/*--------------------------------------------------------------------------
  
  MapCommandに「マップ縮小図」という項目を追加します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/04/08 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = SetupCommand.configureCommands;
SetupCommand.configureCommands = function(groupArray) {
	alias1.call(this, groupArray);
	
	groupArray.insertObject(SetupCommand.MapThumbnail, groupArray.length - 1);
};

SetupCommand.MapThumbnail = defineObject(BaseListCommand,
{
	_mapThumbnailWindow: null,

	openCommand: function() {
		this._mapThumbnailWindow = createWindowObject(MapThumbnailWindow);
	},
	
	moveCommand: function() {
		return this._mapThumbnailWindow.moveWindow();
	},
	
	drawCommand: function() {
		var x = LayoutControl.getCenterX(-1, this._mapThumbnailWindow.getWindowWidth());
		var y = LayoutControl.getCenterY(-1, this._mapThumbnailWindow.getWindowHeight());
		
		this._mapThumbnailWindow.drawWindow(x, y);
	},
	
	getCommandName: function() {
		return 'マップ縮小図';
	}
}
);

var MapThumbnailWindow = defineObject(BaseWindow,
{
	_picCache: null,
	
	moveWindowContent: function() {
		if (InputControl.isSelectAction() || InputControl.isCancelAction()) {
			this._playCancelSound();
			return MoveResult.END;
		}
		
		return MoveResult.CONTINUE;
	},
	
	drawWindowContent: function(x, y) {
		var cacheWidth = CurrentMap.getWidth() * GraphicsFormat.MAPCHIP_WIDTH;
		var cacheHeight = CurrentMap.getHeight() * GraphicsFormat.MAPCHIP_HEIGHT;
		var width = this.getWindowWidth() - (DefineControl.getWindowXPadding() * 2);
		var height = this.getWindowHeight() - (DefineControl.getWindowYPadding() * 2);
		var graphicsManager = root.getGraphicsManager();
		
		if (this._picCache !== null) {
			if (this._picCache.isCacheAvailable()) {
				this._picCache.drawStretchParts(x, y, width, height, 0, 0, cacheWidth, cacheHeight);
				return;
			}
		}
		else {
			this._picCache = graphicsManager.createCacheGraphics(cacheWidth, cacheHeight);
		}
		
		graphicsManager.setRenderCache(this._picCache);
		root.drawMapAll(root.getCurrentSession().getCurrentMapInfo());
		graphicsManager.resetRenderCache();
		
		this._picCache.drawStretchParts(x, y, width, height, 0, 0, cacheWidth, cacheHeight);
	},
	
	getWindowWidth: function() {
		return 600;
	},
	
	getWindowHeight: function() {
		return 440;
	},
	
	_playCancelSound: function() {
		var soundHandle = root.querySoundHandle('commandcancel');
		MediaControl.soundPlay(soundHandle);
	}
}
);

})();
