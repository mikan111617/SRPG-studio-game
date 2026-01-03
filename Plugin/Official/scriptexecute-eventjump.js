
/*--------------------------------------------------------------------------
  
  自動開始イベントが終了した後に、特定の自動開始イベントを実行できるようにします。
  目的のイベントが既に実行済みになっている場合は、
  「イベントの状態変更」で実行済みを解除しておく必要があります。
  
  使用方法:
  イベントコマンドの「スクリプトの実行」で「コードの実行」にチェックし、
  テキスト領域に
  
  jumpAutoEvent(0);
  
  のように記述します。
  0の部分は、実行したいイベントのIDを指定します。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2015/07/15 公開
  
--------------------------------------------------------------------------*/

function jumpAutoEvent(id)
{
	var i, count, list, event;
	var session = root.getCurrentSession();
	
	if (session === null) {
		return;
	}
	
	list = session.getAutoEventList();
	count = list.getCount();
	for (i = 0; i < count; i++) {
		event = list.getData(i);
		if (event.getId() === id) {
			EventCommandManager._activeEventChecker._eventIndex = i;
			break;
		}
	}
}
