
/*--------------------------------------------------------------------------
  
  コミュニケーションイベントが実行されている時に、
  背後のウインドウを非表示にします。
  主にマップを確認する目的で使用します。
  
  使用方法:
  イベントコマンドの「スクリプトの実行」で「コードの実行」にチェックし、
  テキスト領域に
  
  enableCommunicationWindow(false);
  
  のように記述します。
  falseの場合に非表示となり、trueの場合は表示されます。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/08/17 公開
  
--------------------------------------------------------------------------*/

function enableCommunicationWindow(isEnabled)
{
	SceneManager.getLastScreen().isWindowDisplayable = isEnabled;
}

(function() {

CommunicationScreen.isWindowDisplayable = true;

var alias1 = CommunicationScreen.drawScreenCycle;
CommunicationScreen.drawScreenCycle = function() {
	if (this.isWindowDisplayable) {
		alias1.call(this);
	}
};

var alias2 = CommunicationScreen._endCommunicationEvent;
CommunicationScreen._endCommunicationEvent = function() {
	// enableCommunicationWindow(true);を呼び忘れても、
	// イベント終了時にウインドウは表示状態になる。
	this.isWindowDisplayable = true;
	alias2.call(this);
};

})();
