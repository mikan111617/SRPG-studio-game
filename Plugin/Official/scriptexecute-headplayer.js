
/*--------------------------------------------------------------------------
  
  リーダーが設定されていないゲームにおいては、
  出撃リストの先頭ユニットが仮のリーダーのように扱われますが、
  その先頭ユニットをid変数に格納します。
  スクリプト内データを変数として受け取るテクニックになります。
  
  使用方法:
  イベントコマンドの「スクリプトの実行」で「コードの実行」にチェックし、
  テキスト領域に
  
  setFrontPlayerToVariable(0);
  
  のように記述します。
  0の部分は、id変数タブ内に存在する変数のIDです。
  
  作成者:
  サファイアソフト
  http://srpgstudio.com/
  
  更新履歴:
  2017/06/10 公開
  
--------------------------------------------------------------------------*/

function setHeadPlayerToVariable(variableId)
{
	var table, variableIndex;
	var unit = PlayerList.getAliveList().getData(0);
	
	if (unit === null) {
		return;
	}
	
	// インデックス5を指定することで、id変数の変数テーブルを取得
	table = root.getMetaSession().getVariableTable(5);
	
	// idをインデックスに変換
	variableIndex = table.getVariableIndexFromId(variableId);
	
	// ユニットIDを変数に格納
	table.setVariable(variableIndex, unit.getId());
}
