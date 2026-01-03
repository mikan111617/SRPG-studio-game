
/*--------------------------------------------------------------------------
  
  game.exeが初めて起動された場合のみメッセージを表示します。
  
  使用方法:
  環境パラメータに初期値として、
  
  {isInitialStartup: true}
  
  と記述することができますが、記述しなくても問題ありません。
  起動確認の結果は環境パラメータに保存するため、
  environment.evsを破棄した後にgame.exeを実行すると、
  初回起動とみなされます。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

(function() {

var alias1 = TitleScene._pushFlowEntries;
TitleScene._pushFlowEntries = function(straightFlow) {
	// 既定のDemoMapFlowEntryより先行して追加する
	straightFlow.pushFlowEntry(InitialStartupFlowEntry);
	alias1.call(this, straightFlow);
};

var InitialStartupFlowEntry = defineObject(BaseFlowEntry,
{
	enterFlowEntry: function(titleScene) {
		if (!this._isInitialStartup()) {
			return EnterResult.NOTENTER;
		}
		
		this._prepareInitialStartup();
		
		return EnterResult.OK;
	},
	
	moveFlowEntry: function() {
		this._doEndAction();
		return MoveResult.END;
	},
	
	// イベントによってメッセージの表示を促しているが、全く別の処理に置き換えても動作する
	_prepareInitialStartup: function() {
		var generator;
		var text = root.getConfigInfo().getGameTitle() + 'の初回起動を確認しました。';
		
		this._dynamicEvent = createObject(DynamicEvent);
		generator = this._dynamicEvent.acquireEventGenerator();
		
		generator.screenStateChange(1);
		generator.messageTerop(text, MessagePos.CENTER, false);
		generator.screenStateChange(2);
		
		this._dynamicEvent.executeDynamicEvent();
	},
	
	_doEndAction: function() {
		var env = root.getExternalData().env;
		
		// 以下コードにより、2回目の起動以降は初回起動とみなされない
		env.isInitialStartup = false;
	},
	
	_isInitialStartup: function() {
		var env = root.getExternalData().env;
		
		return typeof env.isInitialStartup === 'undefined' || env.isInitialStartup;
	}
}
);

})();
