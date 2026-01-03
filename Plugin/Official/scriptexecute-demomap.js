
/*--------------------------------------------------------------------------
  
  特定のマップのオープニングイベントを実行します。
  既にマップが開かれている状態では機能しないため、
  拠点イベントか回想イベントで使用します。
  
  使用方法:
  イベントコマンドの「スクリプトの実行」で「コードの実行」にチェックし、
  テキスト領域に
  
  startDemoMap(0);
  
  のように記述します。
  0の部分は、実行したいマップのIDを指定します。
  
  デモマップが実際に実行されるのは、
  全てのイベントコマンドの実行が終了してからになる点に注意してください。
  
  デモマップで背景を変更する場合は、最後のイベントコマンドで背景を終了させます。
  また、BGMを変更している場合は、背景の終了の際にベースBGMに戻るようにします。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

function startDemoMap(mapId)
{
	SceneManager.setDemoMapData(true, mapId);
}

(function() {

var alias1 = SceneManager.moveSceneManagerCycle;
SceneManager.moveSceneManagerCycle = function() {
	if (this._isDemoMapMode) {
		if (this._demoMapEvent === null) {
			this._demoMapEvent = createObject(DemoMapEvent);
			this._demoMapEvent.enableTransition(true);
			this._demoMapEvent.enterDemoMapEvent(this._demoMapId);
		}
		
		if (this._demoMapEvent.moveDemoMapEvent() !== MoveResult.CONTINUE) {
			this.setDemoMapData(false, -1);
		}
		
		return MoveResult.CONTINUE;
	}
	
	return alias1.call(this);
};

var alias2 = SceneManager.drawSceneManagerCycle;
SceneManager.drawSceneManagerCycle = function() {
	alias2.call(this);
	
	if (this._demoMapEvent !== null) {
		this._demoMapEvent.drawDemoMapEvent();
	}
};

var alias3 = SceneManager.backSceneManagerCycle;
SceneManager.backSceneManagerCycle = function() {
	if (this._demoMapEvent !== null) {
		this._demoMapEvent.backDemoMapEvent();
	}
	
	return alias3.call(this);
};

SceneManager.setDemoMapData = function(isDemoMapMode, demoMapId) {
	this._isDemoMapMode = isDemoMapMode;
	this._demoMapId = demoMapId;
	this._demoMapEvent = null;
};

SceneManager.setDemoMapData(false, -1);

})();
